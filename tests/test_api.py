import unittest

try:
    from app import app
except ModuleNotFoundError as exc:
    if exc.name != "flask":
        raise
    app = None


@unittest.skipIf(app is None, "Flask is not installed; install requirements.txt")
class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_home(self):
        self.assertEqual(self.client.get("/").status_code, 200)

    def test_config(self):
        self.assertEqual(len(self.client.get("/api/config").json["profiles"]), 5)

    def test_analysis(self):
        r = self.client.post(
            "/api/analyze",
            json={"text": "了解です。", "recipient": "manager", "mode": "snippet"},
        )
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json["corrected"], "承知しました。")

    def test_bad_payload(self):
        for payload in ([], {}, {"text": "a", "recipient": []}):
            self.assertEqual(
                self.client.post("/api/analyze", json=payload).status_code, 400
            )

    def test_evaluate(self):
        self.assertEqual(self.client.get("/api/evaluate").json["total"], 44)
