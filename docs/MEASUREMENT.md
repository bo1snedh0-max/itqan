# Measurement model v0.1

This is an inspectable heuristic, not item-response theory or an externally validated readiness score. There is no calibrated difficulty parameter or norm-referenced percentile.

For each bank and question, only the most recent attempt determines current correctness. A correct guess is worth 0.30, an unsure correct answer 0.55, and a confident correct answer 0.80. A confident correct answer with an earlier correct attempt at least 24 hours before it earns 1.00. The earlier attempt need not be confident. A latest incorrect answer earns 0.

Decay is `max(0.5, 1 - max(0, ageDays - 7) / 60)`. Each topic score is the floored mean across **all** questions in that topic, including unseen questions with zero evidence. Core score is the floored unweighted mean of core topic scores. Equal topic weighting is a deliberate prototype choice, not an exam blueprint. Core 100 unlocks advanced practice; overall level is core until then, and 100 + advanced mean afterward. Decay or a new error can move the learner back below 100.

Coverage is separate: the fraction of distinct questions attempted in each core topic, averaged across topics. A session's correct count is divided by its planned question count, including unanswered questions if the timer expires or the session ends early. Because feedback is shown after each response, session accuracy is a learning-session statistic, not a clean exam-readiness estimate.

Selection ranks eligible non-repeated questions by topic weakness, novel items, overdue items, prior mistakes, high-confidence errors, and explicitly tagged reflection topics. A small random tie-breaker prevents a fixed sequence. This is rules-based adaptation, **not** a psychometrically validated computerized adaptive test. Difficulty is author-provided, not learned from response data. Questions are never repeated within one session.

Reflection text remains local and is not semantically analyzed. The learner selects topic tags; these and errors/low confidence direct future focused sessions. The last five completed sessions supply reflection priorities.

Known limits: self-reported confidence can be gamed; repeated known questions do not prove transfer; small banks underrepresent a specialty; forgetting rates vary; local device clocks can change; imported author review labels are not verified. Invalid or changed bank identifiers can contaminate historical results, so content revisions must use new IDs.

Before claiming readiness for a specialty exam, define a reviewed blueprint, independent novel-item holdouts, adequate concept coverage, unseen timed assessments without feedback, expert content review, and empirical validation. Investigate differential item functioning and report uncertainty rather than fake precision. These are future work, not features implemented in v0.1.
