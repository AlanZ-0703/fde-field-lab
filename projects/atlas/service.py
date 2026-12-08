"""Access-scoped, extractive policy search with exact source snippets."""

import math
import re
from collections import Counter
from contracts import field, require, rows


def terms(text):
    result = []
    for phrase in re.findall(r"[一-鿿]+|[a-z0-9]+", text.lower()):
        if phrase.isascii() or len(phrase) == 1:
            result.append(phrase)
        else:
            result.extend(phrase[i : i + 2] for i in range(len(phrase) - 1))
    return result


def run(data):
    role = data["role"]
    require(role in ("public", "staff"), "请选择有效身份")
    query = set(terms(field(data["query"], "问题", 140)))
    visible = []
    for d in rows(data, "docs", 60):
        require(d["role"] in ("public", "staff"), "资料权限无效")
        if role == "public" and d["role"] != "public":
            continue
        doc = dict(id=d["id"], title=field(d["title"]), text=field(d["text"], limit=1800))
        visible.append((doc, Counter(terms(doc["title"] + " " + doc["text"]))))
    n = len(visible)
    avg = sum(sum(w.values()) for _, w in visible) / max(1, n) or 1
    df = Counter(t for _, words in visible for t in words)
    hits = []
    for doc, w in visible:
        overlap = query & w.keys()
        norm = 1.2 * (0.25 + 0.75 * sum(w.values()) / avg)
        score = sum(
            math.log(1 + (n - df[t] + 0.5) / (df[t] + 0.5)) * 2.2 * w[t] / (w[t] + norm)
            for t in overlap
        )
        if overlap:
            hits.append(dict(**doc, score=round(score, 3), matched=sorted(overlap)))
    hits.sort(key=lambda d: (-d["score"], d["id"]))
    # A lone incidental bigram in a long question is too weak to answer.
    strong = bool(hits) and len(hits[0]["matched"]) >= max(1, math.ceil(len(query) * 0.30))
    best = hits[0] if strong else None
    return dict(
        sources=hits[:3],
        authorized=n,
        answer=best["text"] if best else None,
        citation=best["id"] if best else None,
        summary=f"可见 {n} 篇 · " + ("找到原文依据" if strong else "证据不足，转人工"),
    )
