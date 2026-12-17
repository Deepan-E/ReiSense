# Verification checklist

## Packaging checks

- 16 engine unit tests passed.
- 5 Flask endpoint tests skipped because Flask was not installed and the packaging runtime could not download it.
- JavaScript syntax check passed (`node --check static/app.js`).
- Benchmark evaluation executed on 44 labeled examples.
- No live Flask browser verification was possible in the packaging environment.

## Local acceptance

Install dependencies and execute the full test suite using the README commands. Confirm no tests are skipped. Start Flask, visit http://127.0.0.1:5000 and verify:

- [ ] Manager update sample shows three matched issues and a mixed-register advisory. The subject-dependent correction is not applied automatically.
- [ ] Client apology sample displays external greeting review and direct suggestions.
- [ ] Manager vs colleague changes treatment of 了解です。 in excerpt mode.
- [ ] Double honorific sample shows two matches with corrections.
- [ ] English/Japanese switch translates labels and findings, and preserves entered text.
- [ ] Copy button copies the suggested revision (allow clipboard access if prompted).
- [ ] Editing text clears stale results; blank input shows feedback.
- [ ] Benchmark displays 44 cases and 90.9% accuracy; inspect failed cases.
- [ ] Narrow the browser window to check the responsive layout.

## Screenshots for the README

Capture during the relevant acceptance check, not by rerunning the test solely for a screenshot. Use built-in sample data, not real business email.

1. During the Manager update analysis: capture the application area with recipient, sample message, score, original highlights and visible findings. Exclude unrelated tabs, personal information and terminal windows. Save as `docs/screenshots/analysis.png`.
2. During benchmark evaluation: capture the evaluation panel with all metrics and expanded case table (first few rows sufficient). Save as `docs/screenshots/evaluation.png`.

After capturing, add these links to README under a Screenshots heading:

```markdown
![Recipient-aware message analysis](docs/screenshots/analysis.png)
![Detection evaluation](docs/screenshots/evaluation.png)
```

Do not claim the application passed local acceptance until the checks are complete.
