// Step code for features/SCRUM-10_DiscoverMore.feature
import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';

// ---- Given ----

Given('I open the home page', async ({ poManager }) => {
  await poManager.getSCRUM10_HomePage().open();
});

// ---- When ----

When('I view the Discover more list', async ({ poManager }) => {
  await poManager.getSCRUM10_HomePage().expectDiscoverMoreShown();
});

When('I count the options under Discover more', async ({ poManager, scenario }) => {
  scenario.optionCount = await poManager.getSCRUM10_HomePage().countOptions();
});

// ---- Then ----

Then('the Discover more list is shown', async ({ poManager }) => {
  await poManager.getSCRUM10_HomePage().expectDiscoverMoreShown();
});

Then('the Discover more list has 2 or more options', async ({ scenario }) => {
  expect(scenario.optionCount as number).toBeGreaterThanOrEqual(2);
});
