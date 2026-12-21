Status: APPROVED

## AC coverage
- AC1: TC-01 (Positive), TC-02 (Edge)
- AC2: none. ON HOLD (open question in analysis.json: what text the side panel must show). Not counted as missing.
- AC3: none. ON HOLD (open question in analysis.json: what is shown after the panel is closed). Not counted as missing.

## Missing
- None.

## Not matching the AC
- None.

## Other problems
- None.

## Notes (not problems)
- AC1 has no Negative test case. The designer chose this on purpose. A Negative for "a list is shown" would only repeat the failing side of TC-01 and TC-02, so nothing real is left to test. Accepted.
- AC1 limit "multiple options" is 2 or more. TC-02 tests the inside value (2 or more). The outside value (1 option) cannot be set up in the app, so TC-02 Expected says a list with only 1 option fails. Accepted.
- The old TC-02 and TC-03 are now one test case (TC-02). No duplicates remain. TC-01 (list is shown) and TC-02 (number of options) check different things.
- The story does not name the page with "Discover more". The test cases use the home page (app URL in env.json), with the same words as SCRUM-6 ("I open the home page"). The feature file has a comment about this. If the page is wrong in the app, the automation step will report it.
- CSV and feature file match: 2 scenarios named TC-01 and TC-02, tags correct (@AC1, High, Positive or Edge). The Background step "I open the home page" is the same as in SCRUM-6. Wording is plain and each action has one wording.
- Priority: both High (AC1 is the main purpose of the story). Fine under the Priority rules.
