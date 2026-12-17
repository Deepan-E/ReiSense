# Keigo & Business Japanese Checker

A local, rule-based web application for reviewing Japanese business messages according to the recipient and identifying potentially inappropriate politeness, honorifics and email conventions.

**Python · Flask · HTML5 · CSS3 · JavaScript · JSON**

## Why this project?

Japanese business communication requires more than grammatically correct sentences. The relationship between speaker, subject and recipient can change which expressions are appropriate. This project makes common, supported problems visible and explains suggested alternatives in English or Japanese.

## Features

- 42 pattern rules plus mixed-register and email-structure checks.
- Five recipient profiles: manager, client, colleague, subordinate, external business partner.
- Casual phrasing, teineigo, sonkeigo, kenjougo, double honorifics, greeting and closing review.
- Bilingual interface and explanations; original-text highlighting, score and correction preview.
- Context-dependent findings are marked for manual review instead of being automatically rewritten.
- Six built-in examples, full-email and excerpt modes, copyable revisions.
- Message-level detection benchmark, with accuracy, precision, recall and individual outcomes.
- No database, API key, cloud service, AI model, or email storage required. Runs locally.

## Run locally (Windows PowerShell)

Requires Python 3.10+ and Git (for publishing). An internet connection is needed once to install Flask from PyPI.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Open **http://127.0.0.1:5000**. Stop the server with Ctrl+C. These commands do not require changing PowerShell's script execution policy.

macOS / Linux: use `python3 -m venv .venv` and `.venv/bin/python` in place of the Windows virtual-environment executable.

## Demonstration

1. Choose **Manager update** from the samples. Analyze the message.
2. Compare the highlights, score, findings, and revised text. A subject-dependent honorific suggestion is not automatically applied.
3. Set mode to **Sentence / excerpt**, type `了解です。`, and compare Manager vs Colleague. The manager profile recommends a more formal acknowledgment; the colleague profile does not flag it.
4. Load **Double honorifics** and run analysis; switch the interface to Japanese.
5. Run the benchmark and expand its case table. Discuss both misses and false flags.

## Application Screenshots

### Recipient-Aware Keigo Analysis

The checker identifies inappropriate expressions, highlights
detected issues, and provides context-aware corrections
with English explanations.

![Keigo Analysis](docs/screenshots/analysis.png)

### Detection Evaluation

The detection engine achieved 90.9% message-level accuracy
across 44 synthetic benchmark cases.

![Detection Evaluation](docs/screenshots/evaluation.png)

## Architecture

```mermaid
flowchart LR
    A[Browser / HTML CSS JS] -->|JSON request| B[Flask API]
    B --> C[Python rule engine]
    D[JSON profiles and rules] --> C
    C --> E[Match spans and deduplicate]
    E --> F[Advisories, score, suggested revision]
    F --> B
    B -->|JSON response| A
    G[Synthetic benchmark JSON] --> H[Evaluation module]
    H --> C
    H --> B
```

| File | Responsibility |
| --- | --- |
| `app.py` | Web routes, JSON endpoints and request validation |
| `keigo/engine.py` | Profile-aware matching, span overlap handling, email and register checks, score and correction |
| `keigo/evaluation.py` | Message-level benchmark metrics |
| `data/rules.json` | Editable pattern dictionary, replacements, explanations and penalties |
| `data/profiles.json` | Recipient labels and context descriptions |
| `data/samples.json` | Six demo messages |
| `data/benchmark.json` | 44 synthetic labeled cases |
| `templates/index.html` | Web interface structure |
| `static/style.css` / `static/app.js` | Responsive styling, localization, API calls and safe result rendering |
| `tests/` | Engine and Flask endpoint tests |
| `docs/` | Rule references, methodology, verification and publishing steps |

## Tests and benchmark

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

The included engine tests ran successfully during packaging: **16 passed**. The five Flask endpoint tests were skipped in the packaging environment because Flask could not be installed there. Run the full suite after installing the dependency; browser checks also remain to be performed locally.

Bundled synthetic message-level evaluation (44 cases):

| Metric | Result |
| --- | ---: |
| Accuracy | 90.9% |
| Precision | 95.0% |
| Recall | 86.4% |
| Correctly detected flawed messages | 19 |
| Correctly cleared valid messages | 21 |
| Missed flawed messages | 3 |
| False flags | 1 |

These are reproducible results on a small, developer-authored demonstration set, not independent validation on real business email. Expected labels assume ordinary business contexts. The dataset and rules were authored together, and results must not be generalized to real-world accuracy.

## Limitations and responsible use

The checker uses regular expressions, not morphological or semantic analysis. It cannot reliably infer omitted subjects, relationships, quotation boundaries, conjugations beyond its patterns, or company-specific etiquette. A score of 100 only means no supported flags were found. Review-only suggestions are not applied automatically. Conventional greeting checks are heuristics and do not imply every email needs a greeting or closing. Review every revision before sending.

See [rule methodology and sources](docs/RULES.md), [verification checklist](docs/VERIFICATION.md), and [GitHub publishing steps](docs/GITHUB.md).
