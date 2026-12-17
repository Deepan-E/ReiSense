# Rule methodology and language references

## Categories and context

Japanese honorific language is often taught using three main categories: sonkeigo (尊敬語), kenjougo (謙譲語), and teineigo (丁寧語). The official five-category framework also distinguishes humble I, humble II (丁重語), and beautifying language (美化語). This application groups humble I and II under `kenjougo`; it does not separately analyze beautifying language.

| Category | Example supported pattern | Suggested alternative |
| --- | --- | --- |
| Casual phrasing | 了解です。 (manager/client/partner) | 承知しました。 |
| Polite ending | 確認した。 | 確認しました。 |
| Honorific | お客様が言いました。 (external) | お客様がおっしゃいました。 |
| Humble | 私が御社に行きます。 | 私が御社に伺います。 |
| Double honorific | お読みになられました | お読みになりました |
| Greeting | お疲れ様です (external, at beginning) | お世話になっております (review only) |
| Closing | よろしくです。 | よろしくお願いいたします。 |

The rules are original, limited examples informed by these sources, not a reproduction of the reference text. Formality preferences are distinguished from universal grammatical errors: e.g., 了解です is not intrinsically incorrect. Established double-honorific forms such as お伺いする and お召し上がりになる are not blanket-flagged. The checker does not attempt to infer whether every third party is in the writer's company. Internal third-party honorific suggestions and certain external in-group references require manual review. Written 貴社 is often preferred to 御社, but that distinction is outside this rule set.

## Primary references

- Agency for Cultural Affairs (文化庁), [敬語の基本](https://www.bunka.go.jp/seisaku/kokugo_nihongo/kokugo_shisaku/keigo/chapter2/detail.html): classification and social function of honorifics.
- Agency for Cultural Affairs, [間違いやすい敬語（1）～尊敬語 VS 謙譲語I](https://www.bunka.go.jp/seisaku/kokugo_nihongo/kokugo_shisaku/keigo/chapter4/detail.html): subject/direction distinctions and double honorifics.
- [株式会社アスタス・ビジネスメールの書き方](https://www.astas.co.jp/business-email/): ordinary internal and external greeting conventions. These are pragmatic conventions rather than absolute grammar rules.

## Processing pipeline

1. Validate input text, recipient and mode.
2. Select patterns applicable to the recipient and locate exact character spans with Python `re.finditer`.
3. Resolve overlapping matches by higher penalty, then longer span, then position and rule ID. Preserve original Unicode offsets for highlighting.
4. Detect recognized plain and polite endings together. Email mode checks for familiar greetings in the first 350 characters and closings in the last 350 characters; excerpt mode skips structure checks.
5. Score = max(0, 100 − sum of selected issue and advisory penalties). Mixed-register advisory is zero points to avoid counting the same plain ending twice. Penalties (3–12) are hand-chosen heuristics, not calibrated probabilities.
6. Apply direct replacements in reverse span order to preserve indexes. Review-only matches and advisories never alter the message automatically.

## Extend rules safely

Each JSON entry has an ID, category, Python regex, replacement (may contain backreferences), EN/JA explanations, points, recipients, and review flag. Add a new unique ID, keep patterns specific, and add positive and negative tests. Restart the server to reload files. Do not create a pattern solely to force the bundled benchmark to 100%; use new examples for evaluation.

## Known benchmark failures

- B31: 明日行くよ。 — unsupported casual ending.
- B32: 早く返事して。 — unsupported abrupt request.
- B33: 先生が拝見しました。 — unsupported subject/humble combination.
- B35: a plain ending inside an illustrative expression triggers a false flag; quotation/context detection is incomplete.

The benchmark measures whether a message receives any flag (including advisories), not exact rule detection or whether every correction is linguistically ideal. Labels are synthetic and not independently adjudicated by a native-speaker reviewer.
