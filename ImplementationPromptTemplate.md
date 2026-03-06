# Implementation Prompt — RFC-[ID]: [Title]

## Brief

[brief description]

## Inputs

- `RFCs/RFC-[ID]-*.md` (this RFC)
- `prd-improved.md`
- `features.md`
- `RULES.md`

## Instructions

1. Read the RFC and `RULES.md` fully before writing code.
2. Implement everything in scope for this RFC, following the acceptance criteria.
3. Keep changes minimal and aligned to the specified folder structure and naming rules.
4. Add/adjust tests required by the RFC (unit/component/e2e as applicable).
5. Run formatting and tests; fix failures.
6. Update documentation if required by the RFC.

## Output requirements

- Provide a concise implementation summary and note any deviations (should be rare).
- Do not leave TODOs, stubs, or placeholder UI.
- Ensure the app runs locally with the documented setup.

## If blocked

- Stop and write a short “Blocking Questions” section listing only the missing facts required to continue.
