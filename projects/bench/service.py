"""Paired regression tests for two exported model runs."""

import math
from contracts import field, num, rows, require


def normalize(text):
    return "".join(field(text, "答案", 900).lower().split())


def run(data):
    cases = rows(data, "cases")
    budget = num(data["budget"], "P95 时延上限", 1, 60000)
    table, metrics = [], {}
    for case in cases:
        expected = normalize(case["expected"])
        source = case["source"]
        require(source is None or field(source), "证据编号无效")
        require(
            (expected == "拒答") == (source is None),
            "拒答的金标来源应为 null，其他问题必须提供来源",
        )
        result = dict(id=case["id"], expected=case["expected"])
        for key in ("A", "B"):
            r = case[key]
            ms = num(r["ms"], "时延", 0, 600000)
            correct = normalize(r["answer"]) == expected
            grounded = r["source"] == source
            reason = "通过" if correct and grounded else ("引文不符" if correct else "答案不符")
            result[key] = dict(ok=correct and grounded, reason=reason, answer=r["answer"], ms=ms)
        table.append(result)
    for key in ("A", "B"):
        times = sorted(r[key]["ms"] for r in table)
        hits = sum(r[key]["ok"] for r in table)
        metrics[key] = dict(
            hits=hits,
            rate=round(100 * hits / len(table), 1),
            p95=times[math.ceil(0.95 * len(times)) - 1],
        )
    regressions = [r["id"] for r in table if r["A"]["ok"] and not r["B"]["ok"]]
    fixed = [r["id"] for r in table if not r["A"]["ok"] and r["B"]["ok"]]
    allow = (
        not regressions and metrics["B"]["p95"] <= budget and metrics["B"]["hits"] == len(table)
    )
    decision = "通过" if allow else "暂缓"
    return dict(
        metrics=metrics,
        cases=table,
        regressions=regressions,
        fixed=fixed,
        decision=decision,
        summary=f"{decision} · 修复 {len(fixed)} 项 · 回退 {len(regressions)} 项",
    )
