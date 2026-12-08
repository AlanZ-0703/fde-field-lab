from tests.base import Case


class Atlas(Case):
    slug = "atlas"

    def test_exact_quote(self):
        d = self.fixture()
        out = self.send(d)
        self.assertEqual(out["citation"], "R-07")
        self.assertEqual(out["answer"], d["docs"][0]["text"])

    def test_filter_before_ranking(self):
        d = self.fixture("edge")
        r = self.send(d)
        self.assertIsNone(r["answer"])
        self.assertNotIn("三十元", str(r))
        self.assertNotIn("L-03", str(r))
        d["role"] = "staff"
        self.assertEqual(self.send(d)["citation"], "L-03")

    def test_no_match(self):
        d = self.fixture()
        d["query"] = "火星基地"
        self.assertEqual(self.send(d)["sources"], [])
        d["role"] = "owner"
        self.send(d, 422)
