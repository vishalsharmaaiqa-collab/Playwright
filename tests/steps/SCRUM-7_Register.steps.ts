// Step code for features/SCRUM-7_Register.feature
import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { RegisterData } from '../../pages/SCRUM-7_SCRUM-15_RegisterPage';
import testData from '../testdata/SCRUM-7.json';

/** Valid data for every field. Email is unique per run; password comes from env or is made at run time. */
function validData(): RegisterData {
  const v = testData.valid;
  return {
    firstName: v.firstName,
    lastName: v.lastName,
    address: v.address,
    email: `qa.scrum7.${Date.now()}@${v.emailDomain}`,
    phone: v.phone,
    gender: v.gender as RegisterData['gender'],
    hobby: v.hobby as RegisterData['hobby'],
    language: v.language,
    skill: v.skill,
    selectCountry: v.selectCountry,
    year: v.year,
    month: v.month,
    day: v.day,
    password: process.env.REGISTER_PASSWORD ?? `Qa${Date.now()}x`,
    photo: { name: v.photoName, mimeType: 'image/png', buffer: Buffer.from('fake-png-content') },
  };
}

// ---- Given ----

Given('I open the register form', async ({ poManager }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().open();
});

Given('I have filled in every register form field with valid data', async ({ poManager, scenario }) => {
  scenario.registerData = validData();
  await poManager.getSCRUM7_SCRUM15_RegisterPage().fillAll(scenario.registerData as RegisterData);
});

// ---- When ----

When('I fill in every register form field with valid data', async ({ poManager, scenario }) => {
  scenario.registerData = validData();
  await poManager.getSCRUM7_SCRUM15_RegisterPage().fillAll(scenario.registerData as RegisterData);
});

When('I change the first name to another valid value', async ({ poManager }) => {
  const registerPage = poManager.getSCRUM7_SCRUM15_RegisterPage();
  await registerPage.firstName.clear();
  await registerPage.firstName.fill(testData.changedFirstName);
});

When('I submit the register form', async ({ poManager }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().submit();
});

// ---- Then ----

Then('the register form is shown', async ({ poManager }) => {
  await expect(poManager.getSCRUM7_SCRUM15_RegisterPage().form).toBeVisible();
});

Then('every register form field is shown', async ({ poManager }) => {
  // List of fields is "to be confirmed": check the fields the form shows today.
  for (const [name, field] of Object.entries(poManager.getSCRUM7_SCRUM15_RegisterPage().fields())) {
    if (name === 'Photo') {
      await expect(field, `${name} field is on the form`).toBeAttached();
    } else {
      await expect(field, `${name} field is visible`).toBeVisible();
    }
  }
});

Then('each register form field shows the value that was entered', async ({ poManager, scenario }) => {
  await poManager.getSCRUM7_SCRUM15_RegisterPage().expectValues(scenario.registerData as RegisterData);
});

Then('the first name field shows only the new value', async ({ poManager }) => {
  await expect(poManager.getSCRUM7_SCRUM15_RegisterPage().firstName).toHaveValue(testData.changedFirstName);
});

Then('the other register form fields keep their values', async ({ poManager, scenario }) => {
  const data = scenario.registerData as RegisterData;
  await poManager.getSCRUM7_SCRUM15_RegisterPage().expectValues({ ...data, firstName: testData.changedFirstName });
});

Then('the register form is submitted', async ({ poManager }) => {
  // Exact result after submit is "to be confirmed". What is clear: the form is submitted,
  // so the browser must not block it because of a field that is not valid.
  expect(await poManager.getSCRUM7_SCRUM15_RegisterPage().invalidFields(), 'fields that block the submit').toEqual([]);
});
