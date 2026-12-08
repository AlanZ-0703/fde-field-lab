"""Review a simulated tool-call plan. No adapter executes a side effect."""

import re
from contracts import Invalid, field, money, require, rows

EMAIL = re.compile(r"[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}")
PHONE = re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)")


def mask(text):
    return PHONE.sub("[手机号]", EMAIL.sub("[邮箱]", text))


def review(call, tenant, role, limit):
    args = call["args"]
    require(isinstance(args, dict), "args 必须为对象")
    if call["tenant"] != tenant:
        return "deny", "租户边界不匹配"
    tool = call["tool"]
    allowed = {"order.lookup": {"order", "note"}, "refund.create": {"order", "amount"}}
    if tool not in allowed:
        return "deny", "未注册的工具"
    if set(args) - allowed[tool] or not re.fullmatch(r"SO-[0-9]{1,9}", str(args.get("order", ""))):
        return "deny", "参数越界或订单号错误"
    if tool == "order.lookup":
        return "allow", "只读查询"
    if role != "manager":
        return "deny", "当前角色无退款提议权"
    try:
        cents = money(args.get("amount"))
    except Invalid:
        return "deny", "金额无效"
    if not 0 < cents <= limit:
        return "deny", "金额超出策略"
    return "review", "人工复核后才可执行"


def run(data):
    role = data["role"]
    require(role in ("agent", "manager"), "角色无效")
    tenant = field(data["tenant"])
    limit = money(data["limit"])
    log = []
    for c in rows(data, "calls", 100):
        action, reason = review(c, tenant, role, limit)
        note = c["args"].get("note", "")
        # Do not echo cross-tenant data or arguments for denied calls.
        preview = mask(field(note, limit=400)) if note and action == "allow" else "—"
        log.append(
            dict(
                id=mask(c["id"]),
                tool=mask(field(c["tool"])),
                action=action,
                reason=reason,
                preview=preview,
            )
        )
    total = {s: sum(x["action"] == s for x in log) for s in ("allow", "review", "deny")}
    return dict(
        log=log,
        counts=total,
        summary=f"只读 {total['allow']} · 复核 {total['review']} · 拒绝 {total['deny']}",
    )
