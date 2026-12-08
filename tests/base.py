import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from server import create_app, ROOT


class Case(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db = Path(tmp.name) / "unit.sqlite3"
        self.app = create_app(self.db)
        self.app.testing = True
        self.client = self.app.test_client()

    def fixture(self, name="demo"):
        return json.loads(
            (ROOT / "projects" / self.slug / (name + ".json")).read_text(encoding="utf-8")
        )

    def send(self, data=None, status=200, route="run"):
        if data is None:
            data = self.fixture()
        response = self.client.post(f"/api/{self.slug}/{route}", json=data)
        self.assertEqual(response.status_code, status, response.get_data(as_text=True)[:180])
        return response.json.get("result", response.json)
