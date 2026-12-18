# 礼 ReiSense

**Recipient-aware business Japanese checker · 2.0 preview**

Write a message, select the recipient and review the highlighted suggestions. ReiSense runs on your computer with Python, Flask and JSON. No account, database, model or paid service is needed.

## Quick start on Windows

Extract the folder and open PowerShell inside it. Python 3.10 or later is required.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe app.py
```

Open http://127.0.0.1:5000. Stop the server with Ctrl+C. If your existing environment already has Flask, use its Python executable directly. On Linux or macOS use python3 and .venv/bin/python.

## Try it

Choose Client apology. The checker automatically reviews the message after a 450 ms pause. Expand the cue count for points and email checks. Change the relationship to First contact and inspect the greeting suggestion. Accept one change, undo it, then ignore one and compare the revision. Ignoring hides a suggestion for the current review and leaves the source score unchanged. Review-only suggestions require a decision. Missing sections must be added manually.

| Workspace | What to try |
|---|---|
| Dashboard | Read the current session’s check count and latest score |
| Checker | Compare 了解です。 for a manager and colleague in excerpt mode |
| Templates | Choose one of ten drafts, customize fields and transfer to the editor |
| Learn Keigo | Review ten verbs with kana readings, past forms, examples and a quiz |
| Rule library | Search 186 patterns by expression or ID |
| Evaluation | Compare the three synthetic datasets and inspect matched rule IDs |

The UI supports English and Japanese. The English glosses in the verb cards remain visible for learners. The editor sends text to the local Flask process. Undo history is in browser memory only. There is no automatic email sending or persistent message history.

## Architecture

```mermaid
flowchart LR
    UI[Browser editor] --> API[Flask]
    API --> E[Python matching and scoring]
    R[JSON rules and profiles] --> E
    E --> UI
    B[Evaluation cases] --> E
    T[Template and lesson data] --> UI
```

## Evaluation

| Dataset | Correct | Accuracy | Interpretation |
|---|---:|---:|---|
| Original examples | 43/44 | 97.7% | Known examples used during development |
| Challenge | 11/16 | 68.8% | Additional hand-written examples including unsupported language |
| Generated pairs | 288/288 | 100% | Regression checks generated from the new rules |

These measure whether any issue or advisory is present, not correction quality. No dataset has independent expert validation. The challenge set includes four misses and one false flag. See [methodology](docs/RULES.md) and [verification](docs/VERIFICATION.md).

## Updating a repository

See [the one-commit workflow](docs/GITHUB.md). This package is a development candidate. Review local differences before merging.
