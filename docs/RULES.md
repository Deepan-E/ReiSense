# How to interpret ReiSense

The original 42 rules are extended by 144 patterns for explicit subjects, business verbs and plain endings. The engine selects by recipient and checks organization for specific external-facing language. It prioritizes higher penalties and longer spans when matches overlap. Replacements use original Unicode offsets in reverse order. Honorific direction depends on the person acting, the recipient and who benefits. Confirm the meaning manually. References for further reading include the Agency for Cultural Affairs [Keigo materials](https://www.bunka.go.jp/seisaku/kokugo_nihongo/kokugo_shisaku/keigo/).

## Scores

The editor passes a context object. Each category starts at its maximum and stops at zero. Honorifics receive 30 points, tone 20, greeting context 20, structure and closings 15, vocabulary 15. Findings subtract their listed points. Mixed register carries no extra penalty. A cue count reports segments containing a recognized ending, match, greeting or closing. It cannot tell whether all other words are correct. Unrecognized text can score 100. The legacy API without context retains flat deductions and basic greeting and closing checks for comparison with earlier tests.

## Limits

Email checks use explicit markers such as 件名： and a signature separator. First contact adds an introduction check. Replies skip several optional checks. Purpose checks use keywords. Formal settings adjust selected acknowledgments and closings. The checker does not infer omitted subjects, reliably distinguish quotations, parse arbitrary conjugations or translate entire passages. Readings are limited to the lesson dictionary. Review template placeholders and the direction of humble verbs carefully.

The evaluator flags a message if any rule or advisory fires. Precision is true positives divided by all flags. Recall is true positives divided by expected positives. The datasets use the legacy request format, so they do not evaluate the extra UI context checks. Keep rule-derived pairs separate from broader examples.
