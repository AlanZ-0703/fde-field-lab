from tests.base import Case


class Guard(Case):
    slug = "guard"

    def test_no_sensitive_note_echo(self):
        r = self.send()
        self.assertNotIn("@example.org", str(r))
        self.assertEqual(r["counts"], {"allow": 1, "review": 1, "deny": 2})

    def test_tenant_mismatch_and_role(self):
        d = self.fixture("edge")
        r = self.send(d)
        self.assertEqual(r["counts"]["review"], 0)
        self.assertEqual(r["log"][2]["action"], "deny")

    def test_reject_extra_parameters_and_zero(self):
        d = self.fixture()
        d["calls"][0]["args"]["url"] = "example.invalid"
        d["calls"][1]["args"]["amount"] = "0"
        self.assertEqual(self.send(d)["counts"]["deny"], 4)
