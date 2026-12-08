"""Small validation helpers shared by the HTTP layer and the scenario engines."""

import math
import re
from decimal import Decimal, InvalidOperation


class Invalid(ValueError):
    pass


def require(ok, msg):
    if not ok:
        raise Invalid(msg)


def field(value, label="文本", limit=200):
    require(
        isinstance(value, str) and 0 < len(value.strip()) <= limit, f"{label}应为 1–{limit} 个字符"
    )
    return value.strip()


def num(value, label, lo=0, hi=1_000_000, *, integer=False):
    require(
        type(value) in (float, int) and lo <= value <= hi and math.isfinite(value),
        f"{label}应在 {lo} 至 {hi} 之间",
    )
    require(not integer or type(value) is int, f"{label}应为整数")
    return value


def rows(data, key, maximum=200, *, unique="id", empty=False):
    items = data[key]
    require(
        isinstance(items, list) and (empty or items) and len(items) <= maximum,
        f"{key} 要提供{'最多' if empty else '1 至'} {maximum} 条记录",
    )
    require(all(isinstance(x, dict) for x in items), f"{key} 的每项必须是对象")
    if unique:
        ids = [field(x[unique], unique, 80) for x in items]
        require(
            len(set(ids)) == len(items) and all(x[unique] == i for x, i in zip(items, ids)),
            f"{key} 的 {unique} 重复或首尾有空格",
        )
    return items


def money(value):
    """Convert a non-negative decimal text amount to integer minor units."""
    raw = str(value).strip()
    require(re.fullmatch(r"\d{1,9}(?:\.\d{1,2})?", raw), "金额须非负且最多两位小数")
    try:
        return int(Decimal(raw) * 100)
    except InvalidOperation as exc:
        raise Invalid("金额不合法") from exc
