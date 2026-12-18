"""Evaluate message-level binary detection on a bundled synthetic dataset."""

from .engine import analyze, load


def evaluate(dataset="benchmark"):
    rows = []
    counts = dict(tp=0, tn=0, fp=0, fn=0)
    for case in load(dataset + ".json"):
        result = analyze(case["text"], case["recipient"], case["mode"])
        # A message is flagged if it has a matched issue or advisory.
        ids = [x["id"] for x in result["issues"] + result["advisories"]]
        predicted = bool(ids)
        expected = case["expected_flag"]
        key = (
            "tp"
            if predicted and expected
            else "fp" if predicted else "fn" if expected else "tn"
        )
        counts[key] += 1
        rows.append(
            {**case, "predicted_flag": predicted, "outcome": key, "matched_rules": ids}
        )
    total = len(rows)

    def pct(n, d):
        return round(100 * n / d, 1) if d else None

    return {
        **counts,
        "total": total,
        "accuracy": pct(counts["tp"] + counts["tn"], total),
        "precision": pct(counts["tp"], counts["tp"] + counts["fp"]),
        "recall": pct(counts["tp"], counts["tp"] + counts["fn"]),
        "cases": rows,
    }
