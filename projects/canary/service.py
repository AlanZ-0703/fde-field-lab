"""An advisory rollout decision; no live cluster is ever modified."""

from contracts import num, rows


def run(data):
    minimum = num(data["minimum"], "最小样本", 1, 10_000_000, integer=True)
    max_error = num(data["errorBudget"], "允许错误率 (%)", 0, 100)
    max_slow = num(data["slowBudget"], "允许延迟增幅 (%)", 0, 1000)
    checks = []
    for cohort in rows(data, "cohorts", 30):
        for version in ("base", "next"):
            v = cohort[version]
            num(v["requests"], "请求量", 0, 10_000_000, integer=True)
            num(v["errors"], "错误数", 0, v["requests"], integer=True)
            num(v["p95"], "P95", 1, 600000)
        a, b = cohort["base"], cohort["next"]
        rate = 100 * b["errors"] / b["requests"] if b["requests"] else None
        delta = 100 * (b["p95"] - a["p95"]) / a["p95"]
        notes = []
        if min(a["requests"], b["requests"]) < minimum:
            action = "hold"
            notes.append("样本不足")
        else:
            if rate > max_error:
                notes.append("错误率超限")
            if delta > max_slow:
                notes.append("P95 增长超限")
            action = "rollback" if notes else "expand"
        checks.append(
            dict(
                id=cohort["id"],
                count=b["requests"],
                action=action,
                notes=notes,
                error=None if rate is None else round(rate, 3),
                delta=round(delta, 1),
                old=a["p95"],
                new=b["p95"],
            )
        )
    states = [r["action"] for r in checks]
    verdict = next(s for s in ("rollback", "hold", "expand") if s in states)
    decision = dict(rollback="建议回滚", hold="继续观察", expand="允许扩量")[verdict]
    return dict(
        verdict=verdict,
        decision=decision,
        checks=checks,
        summary=f"{decision} · {states.count('expand')}/{len(checks)} 个区域通过",
    )
