from tests.base import Case


class Relay(Case):
    slug = "relay"

    def test_duplicate_replay_and_preview(self):
        self.assertEqual(self.send(route="preview")["accepted"], 2)
        self.assertEqual(self.send()["accepted"], 2)
        again = self.send()
        self.assertEqual(again["accepted"], 0)
        self.assertEqual(again["duplicates"], 3)
        self.assertEqual(again["events"][3]["state"], "invalid")

    def test_expiry_and_conflict(self):
        self.assertEqual(
            [r["state"] for r in self.send(self.fixture("edge"))["events"]],
            ["expired", "accepted", "conflict"],
        )

    def test_rollback_on_bad_event(self):
        d = self.fixture()
        d["events"][-1]["age"] = -1
        self.send(d, 422)
        self.assertEqual(self.send()["accepted"], 2)

    def test_concurrent_delivery(self):
        from concurrent.futures import ThreadPoolExecutor

        def post(_):
            return (
                self.app.test_client()
                .post("/api/relay/run", json=self.fixture())
                .json["result"]["accepted"]
            )

        with ThreadPoolExecutor(4) as pool:
            self.assertEqual(sum(pool.map(post, range(4))), 2)
