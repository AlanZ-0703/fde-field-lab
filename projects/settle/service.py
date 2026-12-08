"""Reconcile partial settlements. All amounts use minor units."""

from collections import defaultdict
from contracts import field, money, rows, require


def run(data):
    expected = {x["id"]: money(x["due"]) for x in rows(data, "orders", 500)}
    net = defaultdict(int)
    counts = defaultdict(int)
    seen = {}
    repeats = []
    for p in rows(data, "payments", 1000, unique=None, empty=True):
        kind = p["kind"]
        require(kind in ("pay", "refund"), "流水类型必须为 pay 或 refund")
        oid = field(p["order"])
        pid = field(p["id"])
        cents = money(p["amount"])
        require(cents > 0, "流水金额必须为正")
        snapshot = (oid, kind, cents)
        if pid in seen:
            require(seen[pid] == snapshot, "同一流水号对应不同内容，请先核实渠道原始记录")
            repeats.append(pid)
            continue
        seen[pid] = snapshot
        net[oid] += cents if kind == "pay" else -cents
        counts[oid] += 1
    result = []
    for oid in sorted(set(expected) | set(net)):
        delta = net[oid] - expected.get(oid, 0)
        if oid not in expected:
            state = "孤立流水"
        elif not counts[oid] and expected[oid] > 0:
            state = "未到账"
        else:
            state = "短款" if delta < 0 else "长款" if delta > 0 else "平账"
        result.append(
            dict(
                order=oid,
                due=expected.get(oid),
                paid=net[oid],
                delta=delta,
                count=counts[oid],
                state=state,
            )
        )
    mismatches = [r for r in result if r["state"] != "平账"]
    absolute = sum(abs(r["delta"]) for r in mismatches)
    return dict(
        items=result,
        unmatched=mismatches,
        absolute=absolute,
        repeats=repeats,
        summary=f"差异 {len(mismatches)} 笔 · 去重 {len(repeats)} 笔 · 绝对差额 {absolute / 100:.2f} 元",
    )
