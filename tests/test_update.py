import unittest
from keigo.engine import analyze, load
from keigo.evaluation import evaluate


class ContextTests(unittest.TestCase):
    def test_first(self):
        r = analyze("お疲れ様です。", "client", "email", {"relationship": "first"})
        self.assertIn("初めて", r["issues"][0]["replacement"])
        self.assertEqual(r["score"], sum(r["breakdown"].values()))

    def test_review(self):
        r = analyze("弊社の社長がいらっしゃいました。", "client", "snippet", {})
        self.assertTrue(r["issues"][0]["review"])
        self.assertEqual(r["text"], r["corrected"])

    def test_purpose(self):
        r = analyze("本日です。", "manager", "email", {"purpose": "apology"})
        self.assertIn("purpose", [a["id"] for a in r["advisories"]])

    def test_dataset(self):
        self.assertEqual(evaluate("pairs")["total"], 288)


def make_case(c):
    def check(self):
        r = analyze(c["text"], c["recipient"], c["mode"], {})
        self.assertEqual(bool(r["issues"] + r["advisories"]), c["expected_flag"])
        if c["expected_flag"]:
            self.assertIn(c["id"][:-1], [i["id"] for i in r["issues"]])

    return check


for case in load("pairs.json"):
    setattr(ContextTests, "test_" + case["id"], make_case(case))
