from tests.base import Case


class Settle(Case):
    slug = "settle"

    def test_reconcile(self):
        r = self.send()
        self.assertEqual(r["absolute"], 50990)
        self.assertEqual(r["repeats"], ["P-14"])
        self.assertEqual(len(r["unmatched"]), 3)

    def test_split_payment_and_refund(self):
        r = self.send(self.fixture("edge"))
        self.assertEqual(r["absolute"], 0)
        self.assertEqual(r["items"][0]["paid"], 10290)

    def test_conflict_and_money_precision(self):
        d = self.fixture()
        d["payments"][-2]["amount"] = "100"
        self.send(d, 422)
        d = self.fixture()
        d["orders"][0]["due"] = "0.009"
        self.send(d, 422)
