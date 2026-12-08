from tests.base import Case


class Trace(Case):
    slug = "trace"

    def test_path_switch(self):
        r = self.send()
        self.assertIn("计算优惠", r["before"]["path"])
        self.assertNotIn("计算优惠", r["after"]["path"])
        self.assertEqual(r["saved"], 65)

    def test_off_path(self):
        self.assertEqual(self.send(self.fixture("edge"))["saved"], 0)

    def test_bad_graph(self):
        for ref in ("合并响应", "未知服务"):
            d = self.fixture()
            d["nodes"][0]["after"] = [ref]
            self.send(d, 422)
