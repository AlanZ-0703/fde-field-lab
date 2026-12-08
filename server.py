"""Local HTTP adapter. Run one scenario with python server.py --only peak."""

import argparse
import json
import os
import sqlite3
import uuid
from contextlib import closing
from importlib import import_module
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException
from contracts import Invalid, require

ROOT = Path(__file__).resolve().parent
SLUGS = (
    "bridge",
    "relay",
    "atlas",
    "bench",
    "dispatch",
    "peak",
    "canary",
    "trace",
    "guard",
    "settle",
)


def create_app(database=None, only=None):
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = 256 * 1024
    app.json.ensure_ascii = False
    app.json.sort_keys = False
    path = Path(database or os.environ.get("FIELD_DB") or ROOT / "instance" / "lab.sqlite3")
    path.parent.mkdir(exist_ok=True, parents=True)
    engines = {s: import_module(f"projects.{s}.service") for s in SLUGS if not only or only == s}
    with closing(sqlite3.connect(path)) as db:
        db.executescript("""
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS runs (
                seq INTEGER PRIMARY KEY, token TEXT UNIQUE, project TEXT,
                created TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
                summary TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS by_project ON runs(project,seq);
            CREATE TABLE IF NOT EXISTS receipts (
                event TEXT PRIMARY KEY, digest TEXT NOT NULL
            );
        """)

    @app.errorhandler(HTTPException)
    def http_error(exc):
        return jsonify(
            error="请求过大，请缩减到 256 KB 以内" if exc.code == 413 else exc.description
        ), exc.code

    @app.errorhandler(Invalid)
    def bad_data(exc):
        return jsonify(error=str(exc)), 422

    @app.after_request
    def headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'"
        )
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/api/projects")
    def projects():
        return jsonify(projects=list(engines))

    @app.get("/api/<slug>/history")
    def history(slug):
        if slug not in engines:
            abort(404)
        with closing(sqlite3.connect(path)) as db:
            result = db.execute(
                "SELECT token,created,summary FROM runs WHERE project=? ORDER BY seq DESC LIMIT 10",
                (slug,),
            )
            return jsonify([dict(id=t, time=c, summary=s) for t, c, s in result])

    @app.post("/api/<slug>/run")
    @app.post("/api/<slug>/preview", defaults={"preview": True})
    def run(slug, preview=False):
        if slug not in engines:
            abort(404)
        data = request.get_json()
        require(isinstance(data, dict), "请提交 JSON 对象")
        run_id = uuid.uuid4().hex[:16]
        try:
            with closing(sqlite3.connect(path, timeout=8)) as db, db:
                if slug == "relay":
                    db.execute("BEGIN IMMEDIATE")
                    result = engines[slug].run(data, db)
                else:
                    result = engines[slug].run(data)
                json.dumps(result, allow_nan=False)
                if preview:
                    db.rollback()
                    return jsonify(id=None, result=result)
                # Keep aggregate summaries only. Do not archive submitted rows or documents.
                db.execute(
                    "INSERT INTO runs(token,project,summary) VALUES(?,?,?)",
                    (run_id, slug, result["summary"]),
                )
                db.execute(
                    """DELETE FROM runs WHERE project=? AND seq NOT IN
                            (SELECT seq FROM runs WHERE project=? ORDER BY seq DESC LIMIT 100)""",
                    (slug, slug),
                )
            return jsonify(id=run_id, result=result)
        except Invalid:
            raise
        except (
            KeyError,
            TypeError,
            AttributeError,
            ValueError,
            IndexError,
            OverflowError,
            RecursionError,
        ):
            return jsonify(error="字段缺失或数据格式有误，请对照示例检查 JSON 类型和数值。"), 422
        except sqlite3.OperationalError:
            return jsonify(error="本地记录暂时不可写，请检查数据库路径或稍后重试。"), 503

    @app.get("/")
    def home():
        if not (ROOT / "dist/index.html").exists():
            return "Build the dashboard first: npm ci && npm run build", 503
        return send_from_directory(ROOT / "dist", "index.html")

    @app.get("/assets/<path:name>")
    def asset(name):
        return send_from_directory(ROOT / "dist/assets", name)

    return app


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--only", choices=SLUGS)
    cli.add_argument("--host", default="127.0.0.1")
    cli.add_argument("--port", type=int, default=8080)
    cli.add_argument(
        "--open",
        action="store_true",
        help="Open the application on loopback in the default browser",
    )
    args = cli.parse_args()
    app = create_app(only=args.only)
    if args.open:
        import webbrowser
        from werkzeug.serving import make_server

        with make_server("127.0.0.1", args.port, app, threaded=True) as server:
            url = f"http://127.0.0.1:{server.server_port}/"
            print(f"Field Lab  {url}   (Ctrl+C to stop)", flush=True)
            webbrowser.open(url)
            server.serve_forever()
    else:
        app.run(host=args.host, port=args.port, debug=False)
