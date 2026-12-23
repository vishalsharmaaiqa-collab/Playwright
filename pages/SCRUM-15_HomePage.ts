import { Page, Locator, expect } from '@playwright/test';

/** Home page: https://demo.automationtesting.in/Index.html */
export class SCRUM15_HomePage {
  readonly signUpEmail: Locator;

  constructor(private page: Page) {
    this.signUpEmail = page.getByPlaceholder('Email id for Sign Up');
  }

  async expectShown() {
    await expect(this.page).toHaveURL(/Index\.html/);
    await expect(this.signUpEmail).toBeVisible();
  }

  async expectNotShown() {
    await expect(this.page).not.toHaveURL(/Index\.html/);
    await expect(this.signUpEmail).toBeHidden();
  }
}
