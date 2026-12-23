// Step code for features/SCRUM-17_Name.feature
import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import testData from '../testdata/SCRUM-17.json';

// ---- Given ----

Given('I open the home page', async ({ poManager }) => {
  await poManager.getLoginPage().navigateToLoginPage();
});

// ---- When ----

When('I click the arrow icon button', async ({ poManager }) => {
  await poManager.getLoginPage().clickArrowButton();
  await expect(poManager.getRegisterPage().heading).toBeVisible();
});

When('I enter a first name', async ({ poManager, scenario }) => {
  scenario.firstName = testData.firstName;
  await poManager.getRegisterPage().enterFirstName(testData.firstName);
});

When('I enter a first name with a space and a hyphen', async ({ poManager, scenario }) => {
  scenario.firstName = testData.firstNameWithSpaceAndHyphen;
  await poManager.getRegisterPage().enterFirstName(testData.firstNameWithSpaceAndHyphen);
});

When('I enter a last name', async ({ poManager, scenario }) => {
  scenario.lastName = testData.lastName;
  await poManager.getRegisterPage().enterLastName(testData.lastName);
});

When('I enter a last name with a space and an apostrophe', async ({ poManager, scenario }) => {
  scenario.lastName = testData.lastNameWithSpaceAndApostrophe;
  await poManager.getRegisterPage().enterLastName(testData.lastNameWithSpaceAndApostrophe);
});

// ---- Then ----

Then('the first name field shows the entered first name', async ({ poManager, scenario }) => {
  await expect(poManager.getRegisterPage().firstName).toHaveValue(scenario.firstName as string);
});

Then('the last name field shows the entered last name', async ({ poManager, scenario }) => {
  await expect(poManager.getRegisterPage().lastName).toHaveValue(scenario.lastName as string);
});
