"""Deterministic text matching; no external services or storage."""

import json
import re
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


PROFILES = load("profiles.json")
RULES = [(r, re.compile(r["pattern"])) for r in load("rules.json")]
SAMPLES = load("samples.json")
PLAIN = re.compile(
    r"(?:問題ない|必要だ|確認した|送った|難しい|できない|予定だ|よろしくね|ありがとう)(?=[。！？!?\n]|$)"
)
POLITE = re.compile(
    r"(?:です|ます|ました|ません|ください|ございます)(?=[。！？!?\n]|$)"
)
GREETINGS = (
    "お疲れ様です",
    "お疲れさまです",
    "お世話になっております",
    "お世話様です",
    "ご苦労様です",
    "初めてご連絡",
    "突然のご連絡",
    "はじめまして",
    "おはようございます",
)
CLOSINGS = (
    "よろしく",
    "お願いいたします",
    "お願いします",
    "申し上げます",
    "ありがとうございます",
    "お礼申し上げます",
    "失礼いたします",
    "敬具",
    "お待ちしております",
)


def analyze(text, recipient, mode="email", context=None):
    if not isinstance(text, str) or not text.strip() or len(text) > 10000:
        raise ValueError("Enter 1–10,000 characters.")
    if not isinstance(recipient, str) or recipient not in PROFILES:
        raise ValueError("Select a valid recipient.")
    if mode not in ("email", "snippet"):
        raise ValueError("Select email or snippet mode.")
    if context is not None and not isinstance(context, dict):
        raise ValueError("Invalid context")
    ctx = context or {}
    external = (
        ctx.get("org", "external" if recipient in ("client", "partner") else "internal")
        == "external"
    )
    first = ctx.get("relationship") == "first"
    strict = ctx.get("formality") == "high"
    candidates = []
    for rule, pattern in RULES:
        if rule["id"] == "G02" and not external:
            continue
        if rule["pattern"].startswith("弊社") and not external:
            continue
        if (
            not (external and rule["pattern"].startswith("弊社"))
            and not (strict and rule["id"] in ("C01", "C02", "C03", "C04"))
            and recipient not in rule["recipients"]
        ):
            continue
        for m in pattern.finditer(text):
            if (
                m.start()
                and text[m.start() - 1] in "「『“"
                and text[m.end() : m.end() + 2] in ("。」", "。』", "。”")
            ):
                continue
            candidates.append(
                {
                    **{
                        k: rule[k]
                        for k in (
                            "id",
                            "category",
                            "points",
                            "explanation_en",
                            "explanation_ja",
                            "review",
                        )
                    },
                    "start": m.start(),
                    "end": m.end(),
                    "original": m.group(),
                    "replacement": m.expand(rule["replacement"]),
                }
            )
    # Higher penalty, then longer span wins when two rules match the same text.
    chosen = []
    for issue in sorted(
        candidates,
        key=lambda x: (-x["points"], -(x["end"] - x["start"]), x["start"], x["id"]),
    ):
        if not any(
            issue["start"] < x["end"] and x["start"] < issue["end"] for x in chosen
        ):
            chosen.append(issue)
    chosen.sort(key=lambda x: x["start"])
    advisories = []

    def advisory(id, category, en, ja, suggestion, points):
        advisories.append(
            dict(
                id=id,
                category=category,
                explanation_en=en,
                explanation_ja=ja,
                replacement=suggestion,
                points=points,
                review=True,
            )
        )

    if (
        PLAIN.search(text) or any(i["category"] == "teineigo" for i in chosen)
    ) and POLITE.search(text):
        # No additional score deduction: matched plain endings already cost points.
        advisory(
            "M01",
            "mixed_register",
            "Recognized plain and polite sentence endings coexist. Review consistency; quotations and headings may be intentional.",
            "普通体と丁寧体が混在しています。引用など意図的な場合もあります。",
            "",
            0,
        )
    if mode == "email":
        if not any(s in text[:350] for s in GREETINGS):
            advisory(
                "A01",
                "greeting",
                "No familiar opening greeting was recognized. A greeting may be unnecessary in an ongoing thread.",
                "一般的な冒頭の挨拶が見つかりません。返信では省略する場合もあります。",
                (
                    "お世話になっております。"
                    if recipient in ("client", "partner")
                    else "お疲れ様です。"
                ),
                3,
            )
        if not any(s in text[-350:] for s in CLOSINGS):
            advisory(
                "A02",
                "closing",
                "No familiar closing phrase was recognized. Choose a closing appropriate to the message.",
                "一般的な結びの言葉が見つかりません。内容に合う表現を検討してください。",
                "よろしくお願いいたします。",
                3,
            )
    # Review-only matches are highlighted but never automatically applied.
    structure = {}
    if mode == "email" and context is not None:
        lines = [l.strip() for l in text.splitlines() if l.strip()]
        checks = [
            (
                "subject",
                r"^件名[:：].+",
                "Add a descriptive subject",
                "件名を確認してください",
            ),
            (
                "address",
                r"(様|御中|各位|部長|課長|先生)$",
                "Check the addressee",
                "宛名を確認してください",
            ),
            (
                "intro",
                r"(と申します|の.{1,20}です。)",
                "Introduce yourself on first contact",
                "初回は自己紹介を検討してください",
            ),
            (
                "signature",
                r"(^[-ー─]{2,}|@|電話|TEL)",
                "Check your signature",
                "署名を確認してください",
            ),
        ]
        for key, pattern, en, ja in checks:
            if key == "intro" and not first:
                continue
            structure[key] = any(re.search(pattern, l) for l in lines)
            if not structure[key] and ctx.get("relationship") != "reply":
                advisory(key, "structure", en, ja, "", 2)
        structure["opening"] = any(g in text[:350] for g in GREETINGS)
        structure["closing"] = any(g in text[-350:] for g in CLOSINGS)
        structure["body"] = any(
            not re.search("^件名|^[-ー─]|様$|御中$|@|と申します", l)
            and not any(g in l for g in GREETINGS + ("よろしく",))
            for l in lines
        )
        if not structure["body"]:
            advisory(
                "body",
                "structure",
                "Check the message body",
                "本文を確認してください",
                "",
                3,
            )
        if first and ("お世話になっております" in text or not structure["opening"]):
            advisory(
                "first",
                "greeting",
                "Consider a first-contact introduction",
                "初回の挨拶を検討します",
                "初めてご連絡いたします。",
                2,
            )
        if (
            external
            and "お疲れ様です" in text
            and not any(i["id"] == "G02" for i in chosen)
        ):
            advisory(
                "external",
                "greeting",
                "Consider an external greeting",
                "社外向けの挨拶を検討します",
                "初めてご連絡いたします。" if first else "お世話になっております。",
                2,
            )
        if first:
            for i in chosen + advisories:
                if i["id"] in ("G02", "G03", "G05", "A01"):
                    i.update(
                        replacement="初めてご連絡いたします"
                        + ("。" if i["id"] == "A01" else ""),
                        review=True,
                        explanation_en="Use a first-contact greeting.",
                        explanation_ja="初回の挨拶を使います。",
                    )
        purpose = ctx.get("purpose")
        for name, pattern, suggestion in [
            ("apology", "申し訳|お詫び|ごめん", "申し訳ございません。"),
            ("request", "お願い|いただけ|ください", "ご確認いただけますと幸いです。"),
            ("meeting", "日|時|予定", "ご都合のよい日時をお知らせください。"),
            ("report", "報告|進捗|完了", "進捗をご報告いたします。"),
            ("follow", "先日|再度|進捗", "先日の件についてご連絡いたします。"),
        ]:
            if purpose == name and not re.search(pattern, text):
                advisory(
                    "purpose",
                    "structure",
                    "Check wording for the selected purpose",
                    "目的に合う表現を確認します",
                    suggestion,
                    2,
                )
    if ctx.get("formality") in ("formal", "high") and "お願いします。" in text:
        advisory(
            "formal",
            "closing",
            "Consider a more formal close",
            "より丁寧な結びを検討します",
            "よろしくお願い申し上げます。" if strict else "よろしくお願いいたします。",
            2,
        )
    weights = {"honor": 30, "tone": 20, "context": 20, "structure": 15, "words": 15}
    breakdown = {k: v for k, v in weights.items()}
    for i in chosen + advisories:
        group = {
            "sonkeigo": "honor",
            "kenjougo": "honor",
            "double_keigo": "honor",
            "teineigo": "tone",
            "mixed_register": "tone",
            "structure": "structure",
            "closing": "structure",
            "greeting": "context",
            "casual": "words",
        }[i["category"]]
        breakdown[group] = max(0, breakdown[group] - i["points"])
    segments = [x for x in re.split(r"[。！？!?\n]+", text) if x.strip()]
    recognized = sum(
        bool(
            POLITE.search(x)
            or any(i["original"] in x for i in chosen)
            or any(g in x for g in GREETINGS + CLOSINGS)
        )
        for x in segments
    )
    score = max(0, 100 - sum(x["points"] for x in chosen + advisories))
    corrected = text
    for i in reversed(chosen):
        if not i["review"]:
            corrected = (
                corrected[: i["start"]] + i["replacement"] + corrected[i["end"] :]
            )
    if context is not None:
        score = sum(breakdown.values())
    return {
        "structure": structure,
        "breakdown": breakdown,
        "coverage": [recognized, len(segments)],
        "text": text,
        "recipient": recipient,
        "mode": mode,
        "score": score,
        "issues": chosen,
        "advisories": advisories,
        "corrected": corrected,
        "rule_count": len(RULES),
        "review_count": sum(x["review"] for x in chosen) + len(advisories),
    }
