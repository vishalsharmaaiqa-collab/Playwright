// =====================================================================
// fixtures.ts: shared setup for every BDD step file
// =====================================================================
// Every step file imports Given / When / Then from here, not from playwright-bdd.
// Each step gets:
//   - poManager : the page classes. e.g. poManager.getSCRUM7_SCRUM15_RegisterPage()
//   - scenario  : a place to keep data between the steps of one scenario.
//                 e.g. Given saves scenario.registerData, Then reads it.
// Both are new for every scenario.
// =====================================================================
import { test as base, createBdd } from 'playwright-bdd';
import { POManager } from '../../pages/POManager';

type Fixtures = {
  poManager: POManager;
  scenario: Record<string, unknown>;
};

export const test = base.extend<Fixtures>({
  poManager: async ({ page }, use) => {
    // The demo site shows Google ads that can cover the page. Block them for every story.
    await page.route(/googlesyndication|doubleclick|googleadservices|adservice\.google/, (route) => route.abort());
    await use(new POManager(page));
  },
  scenario: async ({}, use) => {
    await use({});
  },
});

export const { Given, When, Then } = createBdd(test);
