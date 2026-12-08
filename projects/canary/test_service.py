from tests.base import Case


class Canary(Case):
    slug = "canary"

    def test_segment_rollback(self):
        r = self.send()
        self.assertEqual(r["verdict"], "rollback")
        self.assertEqual(len(r["checks"][2]["notes"]), 2)

    def test_hold_then_expand(self):
        d = self.fixture("edge")
        self.assertEqual(self.send(d)["verdict"], "hold")
        d["cohorts"].pop()
        self.assertEqual(self.send(d)["verdict"], "expand")

    def test_zero_volume_and_invalid_counts(self):
        d = self.fixture()
        d["cohorts"][2]["next"].update(requests=0, errors=0)
        self.assertEqual(self.send(d)["verdict"], "hold")
        d["cohorts"][2]["next"]["errors"] = 1
        self.send(d, 422)
