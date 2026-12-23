# Test report: SCRUM-15

Run: 2026-12-23T06:51:39.498Z

Total: 3 | Passed: 1 | Failed: 2 | Flaky: 0 | Skipped: 0

| Test | Project | Status | Time (s) | Error |
|---|---|---|---|---|
| TC-01 Click the Home tab to open the Home page | QA - Chromium | failed | 11.7 | Error: Timed out 10000ms waiting for expect(locator).toHaveClass(expected) |
| TC-02 Without clicking the Home tab the Home page is not shown | QA - Chromium | passed | 1.3 |  |
| TC-03 Refresh the Home page after clicking the Home tab | QA - Chromium | failed | 11.8 | Error: Timed out 10000ms waiting for expect(locator).toHaveClass(expected) |

## Why tests failed

| Test | Reason (Test code problem / App bug / Setup problem) | Detail |
|---|---|---|
| TC-01 | App bug | The Home page (`Index.html`) opens (AC1), but it has no top menu or Home tab, so the tab cannot show as current (AC2). |
| TC-03 | App bug | The Home page is still shown after refresh (AC1), but it has no Home tab to show as current (AC2). |
