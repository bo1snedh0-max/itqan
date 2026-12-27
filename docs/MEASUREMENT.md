# Measurement model v0.2

## Three different results

- Practice accuracy = correct answers / planned questions, with unanswered counted in the denominator.
- Coverage = distinct attempted core questions / all planned core questions. Coverage is not proficiency.
- Mastery = bounded, confidence-weighted evidence over attempted questions. No numerical level if fewer than 60% of core items were attempted, or any core topic has fewer than two attempts on distinct items. A topic/skill with fewer than two observed items is displayed as pending. These thresholds are prototype design decisions, not calibrated.

## Evidence

For each question only the latest attempt determines correctness. Incorrect = 0, correct guess = 0.25, uncertain correct = 0.55, confident correct = 0.80. A confident correct answer in a different question in the same topic/concept family at least 24 hours after a previous confident correct answer earns 1.00. Repeated success on an identical question alone does not raise 0.80 to 1.00. Legacy/custom questions without concept IDs use the whole topic as a coarse grouping, which is weaker evidence.

Decay: multiply the weight by `max(0.5, 1 - max(0, ageDays - 7) / 60)`. Aggregate over distinct observed questions, including wrong answers, not unseen questions. Skills are author-assigned; scores are illustrative and core-only. Practice mastery cannot be 100 unless all core items have full delayed transfer evidence. If the bank has advanced items, core 100 unlocks them; the advanced estimate is separately gated at 60% coverage and two distinct items per advanced topic. Full 200 requires total advanced evidence as well. Incomplete or stale evidence can cause the estimate to fall. A custom bank with singleton concepts cannot establish full transfer for those concepts without parallel items.

Selection rewards unanswered and overdue questions, current weakness, tagged reflection focus and a fresh parallel item after confident errors or guessing. It penalizes repeating low-confidence items when a parallel alternative is available.

## Independent readiness

The built-in v2 reasoning bank's assessment is a separate set of 12 items in data/readiness.json, not part of practice or question browsing. Items are randomized; no correctness or explanations during the test; at the end report accuracy and counts by skill and topic. Do not add assessment attempts to mastery. Count unanswered items as not correct for the session score. First attempt is treated as first within that browser only; subsequent attempts are labeled practice. Open-source question files are visible, so this is not a secure examination. A repeated test may be memorized; neither result predicts professional readiness.

## Limitations

Synthetic simulated learners check that the rules distinguish some intended patterns. They are not human validation or a psychometric IRT model. Confidence can be gamed, question difficulty is assigned, questions need independent content review, and a local device clock can change. Even two different questions can both be memorized; an independent, novel transfer assessment offers an additional signal but does not prove all skills.
