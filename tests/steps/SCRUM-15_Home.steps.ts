// Step code for features/SCRUM-15_Home.feature
import { expect } from '@playwright/test';
import { When, Then } from './fixtures';

// ---- When ----

// Waits for the Home page, so a step that follows (e.g. refresh) does not run on the old page.
When('I click the Home tab', async ({ poManager }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().clickHomeTab();
  await poManager.getSCRUM15_HomePage().expectShown();
});

When('I refresh the page', async ({ poManager }) => {
  await poManager.page.reload();
});

// ---- Then ----

Then('the Home page is shown', async ({ poManager }) => {
  await poManager.getSCRUM15_HomePage().expectShown();
});

Then('the Home page is not shown', async ({ poManager }) => {
  // First wait for the page that should be open, then check the Home page is not there.
  await expect(poManager.getSCRUM7_SCRUM15_RegisterPage().heading).toBeVisible();
  await poManager.getSCRUM15_HomePage().expectNotShown();
});

Then('the Home tab is shown as the current tab', async ({ poManager }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().expectHomeTabCurrent();
});

Then('the Home tab is not shown as the current tab', async ({ poManager }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().expectHomeTabNotCurrent();
});
