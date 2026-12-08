"""Discrete day-ahead storage scheduling under a connection cap."""

from contracts import require, num


def run(data):
    load, prices = data["load"], data["tariff"]
    require(
        isinstance(load, list) and isinstance(prices, list) and len(load) == len(prices) == 24,
        "需要完整 24 小时负荷和电价",
    )
    cap = num(data["capacity"], "容量", 1, 100, integer=True)
    power = num(data["power"], "最大充放电量", 1, 30, integer=True)
    start = num(data["initial"], "初始电量", 0, cap, integer=True)
    limit = num(data["limit"], "取电上限", 0, 10000)
    states = {start: (0, [])}
    baseline = 0
    for h, (kw, price) in enumerate(zip(load, prices)):
        num(kw, "负荷", 0, 10000)
        num(price, "电价", 0, 100)
        baseline += price * kw
        nxt = {}
        for old, (cost, path) in states.items():
            for new in range(max(0, old - power), min(cap, old + power) + 1):
                change = new - old
                # Battery-side integer kWh. Charge efficiency .9; idealized discharge.
                grid = kw + (change / 0.9 if change > 0 else change)
                if grid < 0 or grid > limit + 1e-9:
                    continue
                total = cost + grid * price
                if new not in nxt or total < nxt[new][0] - 1e-8:
                    nxt[new] = (
                        total,
                        path
                        + [
                            dict(
                                hour=h,
                                load=kw,
                                grid=round(grid, 3),
                                soc=new,
                                delta=change,
                                tariff=price,
                            )
                        ],
                    )
        if not nxt:
            return dict(feasible=False, hour=h, summary=f"{h:02d}:00 取电上限过低，无法满足负荷")
        states = nxt
    if start not in states:
        return dict(feasible=False, hour=24, summary="日末电量无法恢复，需调整取电上限或功率")
    cost, path = states[start]
    return dict(
        feasible=True,
        schedule=path,
        base=round(baseline, 2),
        cost=round(cost, 2),
        savings=round(baseline - cost, 2),
        peak=max(r["grid"] for r in path),
        summary=f"预计电费 {cost:.2f} 元 · 对比无储能节约 {baseline - cost:.2f} 元",
    )
