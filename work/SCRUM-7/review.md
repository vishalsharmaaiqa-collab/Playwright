Status: APPROVED

## AC coverage
- AC1: TC-01 (Positive), TC-02 (Positive), TC-03 (Edge)
- AC2: TC-04 (Positive)

## Missing

## Not matching the AC

## Other problems

## Waiting for answers
These are not counted as problems now. Add them when the open questions in analysis.json are answered.
- AC1 Negative: invalid value in a field (wrong format, characters not allowed, password rules). Needs the answer to "Are there rules for any field?"
- AC1 Edge: field limits (just inside and just outside min/max length). Needs the field rules.
- AC1: one test per field once the list of fields and required fields is known. Needs the answer to "Which fields are on the register form?"
- AC2 Negative: submit with required fields empty, and the error shown. Needs the answer to "Should we test submit with empty or invalid data?"
- AC2 Negative: submit with invalid data, and the error shown. Same question.
- AC2 Negative: register with details that are already registered (e.g. same email). Needs the answer to "What happens if the user registers with details that are already registered?"
- AC2 Edge: state of the submit button before all required fields are filled. Needs the answer to "Is the submit button enabled before all required fields are filled?"
- AC2 Edge: double click on submit, refresh or back after submit. Needs to know what a successful submit looks like first.
- TC-04: exact Expected (message text, redirect page, account created). Needs the answer to "What should happen after a successful submit?" "(to be confirmed)" is accepted for now.
- TC-01: path to the register form and list of fields. Needs the answers to "Where is the register form in the app?" and "Which fields are on the register form?"

## Checked and OK
- Round 1 problems are fixed:
  - TC-01 now checks only that the register form is shown with its fields. It no longer overlaps TC-02.
  - TC-02 TestData no longer asks for a unique email or username. Only TC-04, which submits, asks for it.
- Every test case links to an AC and tests what its AC says. Nothing beyond the story.
- Priority: TC-01, TC-02 and TC-04 are High (main purpose of the story). TC-03 is Medium (a check on input; the user can still go on). All match the Priority rules.
- Steps are numbered and easy to follow. Expected results say what is seen ("(to be confirmed)" accepted for now).
- No duplicates.
