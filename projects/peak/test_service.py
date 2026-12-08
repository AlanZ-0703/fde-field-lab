from tests.base import Case


class Peak(Case):
    slug = "peak"

    def test_energy_balance(self):
        d = self.fixture()
        r = self.send()
        old = d["initial"]
        for h in r["schedule"]:
            self.assertEqual(h["soc"], old + h["delta"])
            self.assertLessEqual(abs(h["delta"]), d["power"])
            self.assertGreaterEqual(h["soc"], 0)
            self.assertLessEqual(h["soc"], d["capacity"])
            self.assertLessEqual(h["grid"], d["limit"])
            self.assertAlmostEqual(
                h["grid"], h["load"] + h["delta"] / (0.9 if h["delta"] > 0 else 1), delta=0.001
            )
            old = h["soc"]
        self.assertEqual(old, d["initial"])
        self.assertAlmostEqual(r["savings"], 14.49)

    def test_infeasible(self):
        self.assertEqual(self.send(self.fixture("edge"))["hour"], 17)

    def test_no_savings_with_flat_rate(self):
        d = self.fixture()
        d.update(tariff=[1] * 24, limit=30)
        self.assertEqual(self.send(d)["savings"], 0)
        d["load"].pop()
        self.send(d, 422)
