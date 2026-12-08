from tests.base import Case


class Bridge(Case):
    slug = "bridge"

    def test_partition(self):
        r = self.send()
        self.assertEqual([x["line"] for x in r["records"] if x["issue"]], [4, 5])
        self.assertEqual(len(r["valid"]), 4)
        self.assertEqual(r["totalCents"], 139470)

    def test_preserve_different_sites(self):
        r = self.send(self.fixture("edge"))
        self.assertEqual(len(r["valid"]), 2)
        self.assertEqual(r["totalCents"], 5160)

    def test_bom_quoted_columns_and_missing_headers(self):
        d = self.fixture()
        d["csv"] = '\ufeff产品号,入库量,含税单价,仓库,备注\nX1,2,0.10,南仓,"A,B"'
        self.assertEqual(self.send(d)["totalCents"], 20)
        d["mapping"]["sku"] = "不存在"
        self.send(d, 422)
