import unittest
from keigo.engine import analyze, RULES, PROFILES, SAMPLES
from keigo.evaluation import evaluate


class EngineTests(unittest.TestCase):
    def review(self, t, r="manager", m="snippet"):
        return analyze(t, r, m)

    def test_recipient(self):
        self.assertTrue(self.review("了解です。")["issues"])
        self.assertFalse(self.review("了解です。", "colleague")["issues"])

    def test_direct(self):
        self.assertEqual(
            self.review("資料を確認した。")["corrected"], "資料を確認しました。"
        )

    def test_double(self):
        self.assertEqual(
            self.review("先生がおっしゃられました。")["issues"][0]["id"], "D01"
        )

    def test_subject(self):
        self.assertEqual(
            self.review("私がいらっしゃいます。")["corrected"], "私が参ります。"
        )

    def test_review_only(self):
        r = self.review("部長が言いました。")
        self.assertTrue(r["issues"][0]["review"])
        self.assertEqual(r["corrected"], r["text"])

    def test_mixed(self):
        self.assertIn(
            "M01",
            [a["id"] for a in self.review("確認しました。問題ない。")["advisories"]],
        )

    def test_email_structure(self):
        self.assertEqual(
            len(self.review("資料を添付します。", "client", "email")["advisories"]), 2
        )
        self.assertFalse(self.review("資料を添付します。", "client")["advisories"])

    def test_no_false_substring(self):
        self.assertFalse(self.review("資料を送ったら連絡します。")["issues"])

    def test_accepted_double(self):
        self.assertFalse(self.review("お伺いします。")["issues"])

    def test_offsets(self):
        r = self.review("📩資料を確認した。\nよろしくね。")
        self.assertEqual(len(r["issues"]), 2)
        for f in r["issues"]:
            self.assertEqual(r["text"][f["start"] : f["end"]], f["original"])
        self.assertEqual(
            r["corrected"], "📩資料を確認しました。\nよろしくお願いいたします。"
        )

    def test_score_floor(self):
        self.assertEqual(self.review("ありがとう。" * 100)["score"], 0)

    def test_clean(self):
        self.assertEqual(self.review("承知しました。")["score"], 100)

    def test_invalid(self):
        for args in [
            ("", "client"),
            ("a" * 10001, "manager"),
            ("a", "invalid"),
            (None, "client"),
            ("a", []),
            ("a", "manager", "bad"),
        ]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                analyze(*args)

    def test_unique_ids(self):
        self.assertEqual(len(RULES), len({r["id"] for r, p in RULES}))

    def test_samples(self):
        self.assertEqual(len(PROFILES), 5)
        for s in SAMPLES:
            self.assertIsInstance(
                analyze(s["text"], s["recipient"], s["mode"])["score"], int
            )

    def test_evaluation(self):
        r = evaluate()
        self.assertEqual(r["total"], sum(r[k] for k in ("tp", "tn", "fp", "fn")))
        self.assertEqual(
            r["accuracy"], round(100 * (r["tp"] + r["tn"]) / r["total"], 1)
        )
        from unittest.mock import patch

        with patch(
            "keigo.evaluation.analyze", return_value={"issues": [], "advisories": []}
        ):
            self.assertEqual(
                evaluate()["fn"], sum(c["expected_flag"] for c in r["cases"])
            )


if __name__ == "__main__":
    unittest.main()
