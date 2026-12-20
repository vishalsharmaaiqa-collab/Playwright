import { defineConfig, devices } from '@playwright/test';
// TypeScript supports importing JSON files directly as modules, 
//TypeScript automatically parses the JSON and provides you with the parsed object, so you can use it directly in your code.
import envData from './tests/testdata/env.json';
import { defineBddConfig } from 'playwright-bdd';

// ---- BDD: .feature files + step code → Playwright tests ----
// `npx bddgen` turns each features/*.feature into a test file in .features-gen/. Run it before `npx playwright test`.
// missingSteps 'fail-on-run': a story whose step code is not written yet (still in Step 3) does not
// break the other stories. Its scenarios fail only if run. To list missing steps for one story:
//   BDD_MISSING_STEPS=fail-on-gen npx bddgen --tags "@SCRUM-7"
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'tests/steps/**/*.ts',
  outputDir: '.features-gen',
  missingSteps: process.env.BDD_MISSING_STEPS === 'fail-on-gen' ? 'fail-on-gen' : 'fail-on-run',
});

export default defineConfig({
  testDir,

  // ---- Time limits: a stuck test gives up instead of waiting forever ----
  timeout: 60_000,          // one test: max 60 s, then it fails and the next test runs
  expect: { timeout: 10_000 }, // one check (await expect(...)): max 10 s
  globalTimeout: 15 * 60_000,  // whole run: max 15 min, then everything stops
  retries: 0,               // a failed test is not run again
  maxFailures: 5,           // 5 failures (e.g. site down)? stop the whole run

  // html for people, json for scripts/report-summary.mjs. open: 'never' so runs don't block.
  reporter: [
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],

  // Shared settings for all projects below
  use: {
    actionTimeout: 15_000,      // one click / fill / select: max 15 s
    navigationTimeout: 30_000,  // one page load: max 30 s
   // trace: 'on-first-retry',
    headless: !!process.env.CI,  // on your PC: browser window shown. In GitHub Actions (CI=true): no window.
  },

  // Projects setup for different browsers
  projects: [
    // QA Environment Projects
    {
      name: 'QA - Chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: envData.QA.url, // Use QA URL here
      },
    },

    {
      name: 'QA - Firefox',
      use: {
        ...devices['Desktop Firefox'],
        baseURL: envData.QA.url, // Use QA URL here
      },
    },

    {
      name: 'QA - Webkit',
      use: {
        ...devices['Desktop Safari'],
        baseURL: envData.QA.url, // Use QA URL here
      },
    },

    // Stage Environment Projects
    {
      name: 'Stage - Chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: envData.Stage.url, // Use Stage URL here
      },
    },

    {
      name: 'Stage - Firefox',
      use: {
        ...devices['Desktop Firefox'],
        baseURL: envData.Stage.url, // Use Stage URL here
      },
    },

    {
      name: 'Stage - Webkit',
      use: {
        ...devices['Desktop Safari'],
        baseURL: envData.Stage.url, // Use Stage URL here
      },
    },
  ],

  // Optional: Add webServer config if needed (local dev server for testing)
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://127.0.0.1:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
