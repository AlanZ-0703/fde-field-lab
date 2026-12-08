"""Reconstruct a critical path from dependency-aware duration samples."""

from contracts import field, rows, num, require


def schedule(nodes, target=None, cut=0):
    finished, timeline, chain = {}, [], {}
    remaining = {n["id"]: n for n in nodes}
    while remaining:
        ready = [n for n in remaining.values() if set(n["after"]) <= finished.keys()]
        require(ready, "依赖成环，无法计算关键路径")
        for node in ready:
            key = node["id"]
            parent = max(node["after"], key=finished.get, default=None)
            start = finished.get(parent, 0)
            length = node["duration"] * (100 - cut) / 100 if key == target else node["duration"]
            finished[key] = start + length
            chain[key] = chain.get(parent, []) + [key]
            timeline.append(dict(id=key, start=start, end=finished[key], duration=length))
            del remaining[key]
    end = max(finished, key=finished.get)
    return dict(time=round(finished[end], 2), path=chain[end], bars=timeline)


def run(data):
    nodes = rows(data, "nodes", 80)
    names = {n["id"] for n in nodes}
    for n in nodes:
        num(n["duration"], "耗时", 1, 600000, integer=True)
        require(isinstance(n["after"], list) and set(n["after"]) <= names, "缺少上游节点")
    target = field(data["target"])
    require(target in names, "找不到目标节点")
    cut = num(data["cut"], "优化幅度", 0, 100)
    before = schedule(nodes)
    after = schedule(nodes, target, cut)
    saved = round(before["time"] - after["time"], 2)
    return dict(
        before=before,
        after=after,
        saved=saved,
        summary=f"端到端减少 {saved:g} ms · 优化后 {after['time']:g} ms",
    )
