from tests.base import Case


class Bench(Case):
    slug = "bench"

    def test_regression_despite_higher_score(self):
        r = self.send()
        self.assertGreater(r["metrics"]["B"]["rate"], r["metrics"]["A"]["rate"])
        self.assertEqual(r["regressions"], ["定制品"])
        self.assertEqual(r["decision"], "暂缓")

    def test_latency_gate(self):
        d = self.fixture("edge")
        self.assertEqual(self.send(d)["decision"], "通过")
        d["budget"] = 779
        self.assertEqual(self.send(d)["decision"], "暂缓")

    def test_refusal_requires_no_source(self):
        d = self.fixture()
        d["cases"][2]["source"] = "fake"
        self.send(d, 422)
