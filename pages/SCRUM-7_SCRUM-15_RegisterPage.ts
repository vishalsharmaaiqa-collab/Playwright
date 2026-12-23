import { Page, Locator, expect } from '@playwright/test';
import envData from '../tests/testdata/env.json';

export type RegisterData = {
  firstName: string;
  lastName: string;
  address: string;
  email: string;
  phone: string;
  gender: 'Male' | 'FeMale';
  hobby: 'Cricket' | 'Movies' | 'Hockey';
  language: string;
  skill: string;
  selectCountry: string;
  year: string;
  month: string;
  day: string;
  password: string;
  photo: { name: string; mimeType: string; buffer: Buffer };
};

const hobbyIds = { Cricket: '#checkbox1', Movies: '#checkbox2', Hockey: '#checkbox3' };

/** Register page: https://demo.automationtesting.in/Register.html */
export class SCRUM7_SCRUM15_RegisterPage {
  readonly heading: Locator;
  readonly form: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly male: Locator;
  readonly female: Locator;
  readonly languages: Locator;
  readonly skills: Locator;
  /** "Country*" dropdown (required). */
  readonly country: Locator;
  /** "Select Country :" select2 dropdown. */
  readonly selectCountry: Locator;
  readonly selectCountryValue: Locator;
  readonly year: Locator;
  readonly month: Locator;
  readonly day: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly photo: Locator;
  readonly submitButton: Locator;
  readonly refreshButton: Locator;
  /** "Home" tab in the top menu. */
  readonly homeTab: Locator;
  /** Menu item around the Home tab. The site marks the current tab's item with the class "active". */
  readonly homeTabItem: Locator;

  constructor(private page: Page) {
    this.heading = page.getByRole('heading', { name: 'Register', level: 2 });
    this.form = page.locator('#basicBootstrapForm');
    this.firstName = page.getByPlaceholder('First Name');
    this.lastName = page.getByPlaceholder('Last Name');
    this.address = page.locator('textarea[ng-model="Adress"]');
    this.email = page.locator('input[type="email"]');
    this.phone = page.locator('input[type="tel"]');
    this.male = page.getByRole('radio', { name: 'Male', exact: true });
    this.female = page.getByRole('radio', { name: 'FeMale', exact: true });
    this.languages = page.locator('#msdd');
    this.skills = page.locator('#Skills');
    this.country = page.locator('#countries');
    this.selectCountry = page.locator('[aria-labelledby="select2-country-container"]');
    this.selectCountryValue = page.locator('#select2-country-container');
    this.year = page.locator('#yearbox');
    this.month = page.locator('select[ng-model="monthbox"]');
    this.day = page.locator('#daybox');
    this.password = page.locator('#firstpassword');
    this.confirmPassword = page.locator('#secondpassword');
    this.photo = page.locator('#imagesrc');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.refreshButton = page.getByRole('button', { name: 'Refresh' });
    this.homeTab = page.getByRole('link', { name: 'Home', exact: true });
    this.homeTabItem = page.getByRole('listitem').filter({ has: this.homeTab });
  }

  hobby(name: RegisterData['hobby']): Locator {
    return this.page.locator(hobbyIds[name]);
  }

  /** Opens the App URL, then goes to the register form with "Skip Sign In". */
  async open() {
    const environment = (process.env.ENVIRONMENT || 'QA') as keyof typeof envData;
    await this.page.goto(envData[environment].url);
    // The site may show a "Checking your browser" page first; the generous timeout lets it pass.
    const skipSignIn = this.page.getByRole('button', { name: 'Skip Sign In' });
    await expect(skipSignIn).toBeVisible({ timeout: 30_000 });
    await skipSignIn.click();
    await expect(this.page).toHaveURL(/Register\.html/);
    await expect(this.heading).toBeVisible();
  }

  /** Every field a user can see on the form, with its label (for "form is shown with its fields"). */
  fields(): Record<string, Locator> {
    return {
      'First Name': this.firstName,
      'Last Name': this.lastName,
      Address: this.address,
      'Email address': this.email,
      Phone: this.phone,
      'Gender Male': this.male,
      'Gender FeMale': this.female,
      'Hobby Cricket': this.hobby('Cricket'),
      'Hobby Movies': this.hobby('Movies'),
      'Hobby Hockey': this.hobby('Hockey'),
      Languages: this.languages,
      Skills: this.skills,
      'Country*': this.country,
      'Select Country': this.selectCountry,
      'Date Of Birth year': this.year,
      'Date Of Birth month': this.month,
      'Date Of Birth day': this.day,
      Password: this.password,
      'Confirm Password': this.confirmPassword,
      Photo: this.photo,
      Submit: this.submitButton,
    };
  }

  async chooseLanguage(language: string) {
    const option = this.page.getByRole('listitem').filter({ hasText: new RegExp(`^\\s*${language}\\s*$`) });
    // Right after the page loads, a click may come before the list is ready and not open it.
    // Click until the list shows (max 10 s), then pick the language.
    await expect(async () => {
      await this.languages.click();
      await expect(option).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 10_000 });
    await option.click();
    // Close the language list so it does not cover other fields.
    await this.page.getByRole('heading', { name: 'Register', level: 2 }).click();
  }

  async chooseSelectCountry(country: string) {
    await this.selectCountry.click();
    await this.page.getByRole('treeitem', { name: country, exact: true }).click();
  }

  /**
   * Fills every field the user can fill.
   * Note: the "Country*" dropdown has no options to choose in the app, so it cannot be filled.
   */
  async fillAll(data: RegisterData) {
    await this.firstName.fill(data.firstName);
    await this.lastName.fill(data.lastName);
    await this.address.fill(data.address);
    await this.email.fill(data.email);
    await this.phone.fill(data.phone);
    await (data.gender === 'Male' ? this.male : this.female).check();
    await this.hobby(data.hobby).check();
    await this.chooseLanguage(data.language);
    await this.skills.selectOption(data.skill);
    await this.chooseSelectCountry(data.selectCountry);
    await this.year.selectOption(data.year);
    await this.month.selectOption(data.month);
    await this.day.selectOption(data.day);
    await this.password.fill(data.password);
    await this.confirmPassword.fill(data.password);
    await this.photo.setInputFiles(data.photo);
  }

  /** Checks every filled field shows the value that was entered. */
  async expectValues(data: RegisterData) {
    await expect(this.firstName).toHaveValue(data.firstName);
    await expect(this.lastName).toHaveValue(data.lastName);
    await expect(this.address).toHaveValue(data.address);
    await expect(this.email).toHaveValue(data.email);
    await expect(this.phone).toHaveValue(data.phone);
    await expect(data.gender === 'Male' ? this.male : this.female).toBeChecked();
    await expect(this.hobby(data.hobby)).toBeChecked();
    await expect(this.languages).toContainText(data.language);
    await expect(this.skills).toHaveValue(data.skill);
    await expect(this.selectCountryValue).toHaveText(data.selectCountry);
    await expect(this.year).toHaveValue(data.year);
    await expect(this.month).toHaveValue(data.month);
    await expect(this.day).toHaveValue(data.day);
    await expect(this.password).toHaveValue(data.password);
    await expect(this.confirmPassword).toHaveValue(data.password);
    await expect(this.photo).toHaveValue(new RegExp(data.photo.name.replace('.', '\\.') + '$'));
  }

  async clickHomeTab() {
    await this.homeTab.click();
  }

  async expectHomeTabCurrent() {
    await expect(this.homeTabItem).toHaveClass(/(^|\s)active(\s|$)/);
  }

  /** The tab must be on the page, so a missing menu does not count as "not current". */
  async expectHomeTabNotCurrent() {
    await expect(this.homeTabItem).toBeVisible();
    await expect(this.homeTabItem).not.toHaveClass(/(^|\s)active(\s|$)/);
  }

  async submit() {
    await this.submitButton.click();
  }

  /** Names of form fields the browser says are not valid (these block the submit). */
  async invalidFields(): Promise<string[]> {
    return this.form.evaluate((f) =>
      Array.from(f.querySelectorAll(':invalid')).map(
        (e) => `${e.id || e.getAttribute('ng-model') || e.tagName}: ${(e as HTMLInputElement).validationMessage}`,
      ),
    );
  }
}
