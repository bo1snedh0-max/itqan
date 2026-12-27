# v0.2 verification

- Unit and DOM-event/local-HTTP integration tests: `npm test`.
- Syntax checks: `npm run check`.
- The four synthetic profiles answered all 24 core practice items:
  - Guesser: correct on 8 of 24, all low-confidence guesses — level 8/200.
  - Beginner: correct on 6 of 24, uncertain — level 14/200.
  - Memorizer: all correct confidently, repeated the same day, no delayed transfer — level 80/200; independent test 4/12, 33%.
  - Expert proxy: correct confidently on both parallel variants with a day of separation — level 100/200 (core mastered; advanced still pending); independent test 12/12.
- A short session with 3/4 correct (75%) shows 17% coverage of the 24 core practice items, with mastery pending.
- Integration test exercises the real application event handlers through a simulated DOM and HTTP server: legacy data, reflection, timer/reload, independent exam isolation, repeated label and calendar. It is not a visual test.
- Model adapter tested with a synthetic provider response; no actual external provider or real AI model was used. Configuration and privacy boundaries are tested separately.

These are deterministic test fixtures constructed to probe intended behavior, not benchmarks on real learners or evidence of improvement in academic outcomes. No independently reviewed or validated specialty bank yet.
