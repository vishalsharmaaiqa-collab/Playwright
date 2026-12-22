Status: CHANGES_NEEDED

## AC coverage
- AC1: TC-01, TC-02
- AC2: TC-01, TC-03, TC-04, TC-06
- AC3: TC-05, TC-06, TC-07

## Missing
- AC1: no Negative test case. TC-01 is Positive and TC-02 is Edge.

## Not matching the AC
None.

## Other problems
- TC-03 and TC-04: same Preconditions and Steps, only a different Expected. Make them one test case (and one scenario) with Expected "A side panel with text is shown, and no new tab is opened".
- After that merge AC2 needs a Negative test case with its own Preconditions or Steps. One way that also fixes the AC1 gap: make TC-02 a Negative test for AC1 and AC2, with Expected "The Discover more list is shown with at least 3 options, and no side panel is shown" after the refresh. Update its CSV row, scenario steps and tags together.
