Status: APPROVED

## AC coverage
- AC1: TC-01 (Positive), TC-02 (Edge)
- AC2: TC-03 (Positive), TC-04 (Negative), TC-06 (Edge), TC-07 (Edge)
- AC3: TC-05 (Positive), TC-06 (Edge), TC-08 (Edge, on hold, @skip)

## Missing
- None. AC1 and AC3 have no Negative case because the story gives no rule to support one. The "more than one option" limit is covered by TC-02.

## Not matching the AC
- None.

## Other problems
- None.

## Notes (not problems)
- Open questions stay open (CI, nobody can answer): AC2 exact side panel text, and AC3 what is shown after closing. TC-03 and TC-06 check only that the panel text is not empty. TC-08 is on hold, tagged @skip, and has a "# Skipped:" reason line.
- The story does not say which page holds "Discover more" (a risk in analysis.json). The home page is used, the same as other stories' feature files.
- The CSV and the feature file match. There is one scenario per test case, and the tags and the step words are consistent.
