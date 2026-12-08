"""Map an ERP export to a normalized inventory staging area."""

import csv
import io
import re
from collections import Counter
from contracts import Invalid, field, money, require


def run(data):
    mapping = data["mapping"]
    require(
        set(mapping) == {"sku", "qty", "price", "site"} and len(set(mapping.values())) == 4,
        "请为四个字段分配不同的来源列",
    )
    reader = csv.reader(
        io.StringIO(field(data["csv"], "CSV", 90000).lstrip("\ufeff")), strict=True
    )
    try:
        headers = [x.strip() for x in next(reader)]
        require(len(set(headers)) == len(headers) and all(headers), "列名有重复或空白")
        require(set(mapping.values()) <= set(headers), "列映射与 CSV 表头不一致")
        records, seen, bad = [], set(), Counter()
        for row in reader:
            require(len(records) < 500, "单次最多接收 500 条")
            try:
                require(len(headers) == len(row), "列数不一致")
                record = {k: row[headers.index(v)].strip() for k, v in mapping.items()}
                sku = record["sku"].upper()
                site = record["site"]
                require(re.fullmatch(r"[A-Z0-9][A-Z0-9_-]{1,31}", sku), "SKU 格式异常")
                require(re.fullmatch(r"[\w-]{1,32}", site), "仓库无效")
                require(
                    re.fullmatch(r"\d{1,6}", record["qty"]) and int(record["qty"]) > 0,
                    "数量须为正整数",
                )
                price = money(record["price"])
                qty = int(record["qty"])
                require((site, sku) not in seen, "同仓 SKU 重复")
                seen.add((site, sku))
                item = dict(sku=sku, site=site, qty=qty, priceCents=price, totalCents=price * qty)
                records.append(dict(line=reader.line_num, item=item, issue=None))
            except Invalid as exc:
                bad[str(exc)] += 1
                records.append(dict(line=reader.line_num, issue=str(exc), item=None))
    except (csv.Error, StopIteration):
        raise Invalid("CSV 引号或表头不完整")
    require(records, "只有表头，没有明细")
    valid = [r["item"] for r in records if r["item"]]
    total = sum(x["totalCents"] for x in valid)
    require(total <= 9_007_199_254_740_991, "批次金额超出精确展示范围")
    return dict(
        records=records,
        valid=valid,
        reasons=bad,
        totalCents=total,
        summary=f"可入库 {len(valid)} 行 · 隔离 {len(records) - len(valid)} 行",
    )
