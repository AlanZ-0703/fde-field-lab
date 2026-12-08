"""Run browser checks against an isolated HTTP server and a fresh database."""

import os
import sys
import subprocess
import threading
import logging
from pathlib import Path
from tempfile import TemporaryDirectory
from werkzeug.serving import make_server
from server import create_app, ROOT


def main():
    if not (ROOT / "dist/index.html").exists():
        sys.exit("Build first with npm run build")
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with TemporaryDirectory() as tmp:
        server = make_server(
            "127.0.0.1", 0, create_app(Path(tmp) / "browser.sqlite3"), threaded=True
        )
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f"http://127.0.0.1:{server.server_port}"
        print("Testing isolated instance", url, flush=True)
        try:
            return subprocess.call(
                ["node", "node_modules/@playwright/test/cli.js", "test", *sys.argv[1:]],
                cwd=ROOT,
                env=dict(os.environ, FIELD_BASE_URL=url, NO_PROXY="localhost,127.0.0.1"),
            )
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=5)


if __name__ == "__main__":
    sys.exit(main())
