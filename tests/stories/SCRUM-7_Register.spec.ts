import { test, expect } from '@playwright/test';
import { POManager } from '../../pages/POManager';
import { RegisterData, SCRUM7_RegisterPage } from '../../pages/SCRUM-7_RegisterPage';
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

test.describe('SCRUM-7: Register the form and submit', { tag: '@SCRUM-7' }, () => {
  let registerPage: SCRUM7_RegisterPage;

  test.beforeEach(async ({ page }) => {
    // Block ad pop-ups so they do not cover the form.
    await page.route(/googlesyndication|doubleclick|googleadservices|adservice\.google/, (route) => route.abort());
    registerPage = new POManager(page).getSCRUM7_RegisterPage();
  });

  test('TC-01 Register form is shown with its fields', async () => {
    await registerPage.open();

    await expect(registerPage.form).toBeVisible();
    // List of fields is "to be confirmed": check the fields the form shows today.
    for (const [name, field] of Object.entries(registerPage.fields())) {
      if (name === 'Photo') {
        await expect(field, `${name} field is on the form`).toBeAttached();
      } else {
        await expect(field, `${name} field is visible`).toBeVisible();
      }
    }
  });

  test('TC-02 Fill in every field of the register form with valid data', async () => {
    const data = validData();
    await registerPage.open();

    await registerPage.fillAll(data);

    await registerPage.expectValues(data);
  });

  test('TC-03 Change a value already entered in a register form field', async () => {
    const data = validData();
    await registerPage.open();
    await registerPage.fillAll(data);

    await registerPage.firstName.clear();
    await registerPage.firstName.fill(testData.changedFirstName);

    await expect(registerPage.firstName).toHaveValue(testData.changedFirstName);
    await registerPage.expectValues({ ...data, firstName: testData.changedFirstName });
  });

  test('TC-04 Submit the register form filled with valid data', async () => {
    const data = validData();
    await registerPage.open();
    await registerPage.fillAll(data);

    await registerPage.submit();

    // Exact result after submit is "to be confirmed". What is clear: the form is submitted,
    // so the browser must not block it because of a field that is not valid.
    expect(await registerPage.invalidFields(), 'fields that block the submit').toEqual([]);
  });
});
