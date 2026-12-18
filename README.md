# 礼 ReiSense

**A bilingual checker for Japanese business emails**

A reply like 了解です。 may be fine between colleagues. When writing to a manager, ReiSense suggests 承知しました。 and explains why. Change the recipient to see how the recommendation changes.

ReiSense runs locally with Python, Flask, JavaScript and JSON. Its 186 pattern rules cover five recipient profiles. The interface and explanations are available in English and Japanese.

![Client apology with a 66-point score, highlighted expressions and a greeting suggestion](docs/screenshots/v2-analysis.png)

## Run locally

Use Python 3.10 or later. In Windows PowerShell, run these commands from the repository root.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Open [ReiSense](http://127.0.0.1:5000). Stop the server with Ctrl+C. On macOS or Linux, create the environment with `python3 -m venv .venv` and use `.venv/bin/python` for the remaining commands.

## Try a review

1. In **Checker**, choose **Client apology**. Leave the default relationship set to **Established**.
2. Expand the recognized segments summary to see how the checker scores honorifics, tone, context, structure and vocabulary.
3. Change the relationship to **First contact**. Compare the suggested greeting.
4. Accept one correction and undo it. Ignore another to remove it from the preview. Ignoring leaves the source score unchanged.

The editor checks text after a 450 ms pause. The browser sends the message to the local Flask process. No account, cloud service, model or message database is required.

## Draft and practice

**Templates** offers ten starting points for common messages. Fill in the names and details, then transfer the draft to the checker.

![Meeting request template and generated Japanese email](docs/screenshots/v2-drafts.png)

**Learn Keigo** includes ten verbs, kana readings, polite and respectful forms, example sentences and a quiz. Use the **Rule library** to look up a specific finding by ID or phrase.

![Japanese honorific quiz and verb reference cards](docs/screenshots/v2-study.png)

## How analysis works

```mermaid
flowchart LR
    A[Message and context] --> B[Flask API]
    B --> C[Python rule engine]
    D[JSON rules and profiles] --> C
    C --> E[Resolve overlapping matches]
    E --> F[Score and explain findings]
    F --> G[Review and revise]
    G --> A
```

A score of 100 means the active rules found no deductions. The cue count measures segments containing recognized expressions. Neither guarantees that the message is appropriate. Omitted subjects, quotations and relationships between companies can change the intended meaning.

## Tests and evaluation

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

All 313 automated tests passed on the packaged V2 build, including 288 generated rule checks. In **Detection evaluation**, each example is classified according to whether the checker raised any finding.

| Synthetic dataset | Correct classifications | Accuracy |
|---|---:|---:|
| Original development examples | 43/44 | 97.7% |
| Additional challenge examples | 11/16 | 68.8% |
| Rule-derived regression pairs | 288/288 | 100% |

The challenge set produced four misses and one false flag. The generated pairs test the patterns they were derived from. These datasets do not measure revision quality or establish accuracy on real business correspondence.

![Challenge results showing four missed issues and one false flag](docs/screenshots/v2-evaluation.png)

[Rule methodology](docs/RULES.md) · [Verification guide](docs/VERIFICATION.md)
