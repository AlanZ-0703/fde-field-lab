"""One simultaneous shift, one work order per technician."""

from functools import lru_cache
from contracts import field, rows, num, require


def run(data):
    staff = rows(data, "staff", 12)
    work = rows(data, "tickets", 24)
    radius = num(data["radius"], "最远距离", 0, 200)
    for obj in staff + work:
        for c in ("x", "y"):
            num(obj[c], c, 0, 100, integer=True)
    for person in staff:
        skills = person["skills"]
        require(
            isinstance(skills, list) and 0 < len(skills) <= 20 and all(field(s) for s in skills),
            "技能列表异常",
        )
    choices = []
    for job in work:
        field(job["skill"])
        num(job["priority"], "优先级", 1, 3, integer=True)
        nearby = []
        for j, person in enumerate(staff):
            distance = abs(person["x"] - job["x"]) + abs(person["y"] - job["y"])
            if job["skill"] in person["skills"] and distance <= radius:
                nearby.append((j, distance))
        choices.append(nearby)

    # Lexicographic objective: maximize total priority, then count, then minimize distance.
    @lru_cache(None)
    def solve(i, used):
        if i == len(work):
            return (0, 0, 0), ()
        score, plan = solve(i + 1, used)
        plan = (None,) + plan
        for j, distance in choices[i]:
            if used & (1 << j):
                continue
            tail, rest = solve(i + 1, used | (1 << j))
            new = (tail[0] + work[i]["priority"], tail[1] + 1, tail[2] - distance)
            if new > score:
                score, plan = new, ((j, distance),) + rest
        return score, plan

    (points, count, negative), plan = solve(0, 0)
    assignments = []
    for i, pair in enumerate(plan):
        why = "无匹配技能或超出半径" if not choices[i] else "同班次资源不足"
        assignments.append(
            dict(
                ticket=work[i]["id"],
                skill=work[i]["skill"],
                priority=work[i]["priority"],
                worker=staff[pair[0]]["id"] if pair else None,
                distance=pair[1] if pair else None,
                reason=None if pair else why,
            )
        )
    return dict(
        assignments=assignments,
        points=points,
        distance=-negative,
        matched=count,
        summary=f"派出 {count}/{len(work)} 单 · 总路程 {-negative} km",
    )
