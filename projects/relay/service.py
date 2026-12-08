"""Local sender and receiver for an at-least-once event stream."""

import hashlib
import hmac
import json
import secrets
import time
from contracts import field, rows, require, num

# A process-local mock sender. No user input selects the secret or a destination.
KEY = secrets.token_bytes(32)


def sign(payload, timestamp):
    material = f"{timestamp}.".encode() + payload
    return hmac.new(KEY, material, hashlib.sha256).hexdigest()


def accept(db, event, payload, signed_at, signature, now):
    if not hmac.compare_digest(signature, sign(payload, signed_at)):
        return "invalid"
    if abs(now - signed_at) > 300:
        return "expired"
    digest = hashlib.sha256(payload).hexdigest()
    change = db.execute(
        "INSERT OR IGNORE INTO receipts(event,digest) VALUES(?,?)", (event, digest)
    )
    if change.rowcount:
        return "accepted"
    (original,) = db.execute("SELECT digest FROM receipts WHERE event=?", (event,)).fetchone()
    return "duplicate" if original == digest else "conflict"


def run(data, db):
    now, events = int(time.time()), []
    for item in rows(data, "events", 60, unique=None):
        event = field(item["id"], "事件编号", 48)
        require(item["action"] in ("paid", "packed", "sent", "refunded"), "不支持的动作")
        body = dict(id=event, order=field(item["order"], "订单", 48), action=item["action"])
        raw = json.dumps(body, sort_keys=True).encode()
        ts = now - num(item["age"], "事件年龄", 0, 86400, integer=True)
        signature = sign(raw, ts)
        if item.get("tamper"):
            raw += b" "
        state = accept(db, event, raw, ts, signature, now)
        events.append(dict(**body, state=state, age=item["age"]))
    ok = sum(e["state"] == "accepted" for e in events)
    repeat = sum(e["state"] == "duplicate" for e in events)
    return dict(
        events=events,
        accepted=ok,
        duplicates=repeat,
        summary=f"入账 {ok} 次 · 去重 {repeat} 次 · 拦截 {len(events) - ok - repeat} 次",
    )
