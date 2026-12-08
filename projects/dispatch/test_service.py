from tests.base import Case


class Dispatch(Case):
    slug = "dispatch"

    def test_no_double_booking(self):
        r = self.send()
        self.assertEqual(len({a["worker"] for a in r["assignments"]}), 4)
        self.assertEqual(r["distance"], 14)

    def test_scarce_skills(self):
        r = self.send(self.fixture("edge"))
        self.assertEqual(r["matched"], 3)
        self.assertIsNone(r["assignments"][-1]["worker"])

    def test_priority_beats_arrival_order(self):
        d = self.fixture()
        d["staff"] = d["staff"][:1]
        r = self.send(d)
        self.assertEqual(r["matched"], 1)
        self.assertEqual(r["points"], 3)
        self.assertEqual(r["distance"], 1)
