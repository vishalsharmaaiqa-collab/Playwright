import { Page, Locator, expect } from '@playwright/test';
import envData from '../tests/testdata/env.json';

/** Home page: https://demo.automationtesting.in/Index.html (sign in / "Skip Sign In") */
export class SCRUM6_HomePage {
  readonly skipSignIn: Locator;
  readonly registerHeading: Locator;
  readonly popUp: Locator;
  readonly popUpClose: Locator;

  constructor(private page: Page) {
    this.skipSignIn = page.getByRole('button', { name: 'Skip Sign In' });
    this.registerHeading = page.getByRole('heading', { name: 'Register', level: 2 });
    this.popUp = page.getByRole('dialog');
    this.popUpClose = this.popUp.getByRole('button', { name: /close|×/i });
  }

  async open() {
    const environment = (process.env.ENVIRONMENT || 'QA') as keyof typeof envData;
    await this.page.goto(envData[environment].url);
  }

  async expectSkipSignInShown() {
    // The site may show a "Checking your browser" page first; the generous timeout lets it pass.
    await expect(this.skipSignIn).toBeVisible({ timeout: 30_000 });
  }

  async expectSkipSignInHidden() {
    await expect(this.skipSignIn).toBeHidden();
  }

  async clickSkipSignIn() {
    await this.expectSkipSignInShown();
    await this.skipSignIn.click();
  }

  async refresh() {
    await this.page.reload();
  }

  /** A pop-up may or may not appear, so close it only when it is there. */
  async closePopUpIfShown() {
    if (await this.popUp.isVisible()) {
      await this.popUpClose.click();
    }
  }

  async expectNoPopUp() {
    await expect(this.popUp).toBeHidden();
  }

  expectNoNewTab() {
    expect(this.page.context().pages()).toHaveLength(1);
  }

  async expectRegisterPage(shown: boolean) {
    if (shown) {
      await expect(this.page).toHaveURL(/Register\.html$/);
      await expect(this.registerHeading).toBeVisible();
    } else {
      await expect(this.page).not.toHaveURL(/Register\.html$/);
      await expect(this.registerHeading).toBeHidden();
    }
  }
}
