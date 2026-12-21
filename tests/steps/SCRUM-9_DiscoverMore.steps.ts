// Step code for features/SCRUM-9_DiscoverMore.feature
import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';

Given('I open the home page', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().openHome();
});

Given('the home page is fully loaded', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectHomeLoaded();
});

Given('I note the side panel text', async ({ poManager, scenario }) => {
  scenario.notedText = await poManager.getSCRUM9_DiscoverMorePage().sidePanelText();
});

When('I open the 2nd option under Discover more', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().openOption(2);
});

When('I open the 1st option under Discover more', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().openOption(1);
});

When('I close the side panel with the cross button', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().closeSidePanel();
});

Then('the Discover more list is shown', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectListShown();
});

Then('the Discover more list has more than one option', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectMoreThanOneOption();
});

Then('the side panel is shown', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectSidePanelShown();
});

Then('the side panel has text', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectSidePanelHasText();
});

Then('the side panel is not shown', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectSidePanelHidden();
});

Then('the cross button is shown in the side panel', async ({ poManager }) => {
  await poManager.getSCRUM9_DiscoverMorePage().expectCloseButtonShown();
});

Then('the side panel text is not the same as the noted text', async ({ poManager, scenario }) => {
  expect(await poManager.getSCRUM9_DiscoverMorePage().sidePanelText()).not.toBe(scenario.notedText);
});
