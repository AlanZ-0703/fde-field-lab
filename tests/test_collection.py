from server import SLUGS, create_app
from tests.base import Case


def load_tests(loader, tests, pattern):
    for slug in SLUGS:
        tests.addTests(loader.loadTestsFromName(f"projects.{slug}.test_service"))
    return tests


class Collection(Case):
    def test_standalone_apps_are_isolated(self):
        for slug in SLUGS:
            with self.subTest(slug=slug):
                api = create_app(self.db, only=slug).test_client()
                self.assertEqual(api.get("/api/projects").json["projects"], [slug])
                other = "peak" if slug != "peak" else "bridge"
                self.assertEqual(api.post(f"/api/{other}/run", json={}).status_code, 404)

    def test_every_fixture_has_a_preview_and_no_history(self):
        for self.slug in SLUGS:
            for variant in ("demo", "edge"):
                with self.subTest(project=self.slug, case=variant):
                    self.assertTrue(self.send(self.fixture(variant), route="preview")["summary"])
                    self.assertEqual(self.client.get(f"/api/{self.slug}/history").json, [])

    def test_invalid_payloads_are_rejected(self):
        for self.slug in SLUGS:
            for payload in ({}, [], {"bad": None}):
                with self.subTest(slug=self.slug, payload=payload):
                    self.assertTrue(self.send(payload, 422)["error"])

    def test_history_is_partitioned_and_does_not_store_query_text(self):
        self.slug = "atlas"
        for _ in range(11):
            self.send({**self.fixture(), "query": "example-do-not-retain"})
        stored = self.client.get("/api/atlas/history").json
        self.assertEqual(len(stored), 10)
        self.assertNotIn("example-do-not-retain", str(stored))
        self.assertEqual(self.client.get("/api/bridge/history").json, [])

    def test_limit_and_media_type(self):
        self.slug = "bridge"
        self.send({"csv": "Z" * 270000}, 413)
        self.assertEqual(self.client.post("/api/bridge/run", data="{}").status_code, 415)
