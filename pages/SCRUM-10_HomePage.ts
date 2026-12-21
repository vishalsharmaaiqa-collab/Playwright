import { Page, Locator, expect } from '@playwright/test';
import envData from '../tests/testdata/env.json';

/** Home page: https://demo.automationtesting.in/Index.html */
export class SCRUM10_HomePage {
  readonly signInButton: Locator;
  /** "Discover more" is a Google ad inside an iframe. */
  readonly discoverMoreTitle: Locator;
  readonly discoverMoreOptions: Locator;

  constructor(private page: Page) {
    const adFrame = page.frameLocator('iframe[id^="google_ads_iframe"]');
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.discoverMoreTitle = adFrame.getByText('Discover more', { exact: true });
    this.discoverMoreOptions = adFrame.getByRole('link');
  }

  /** Opens the App URL (the home page). */
  async open() {
    const environment = (process.env.ENVIRONMENT || 'QA') as keyof typeof envData;
    await this.page.goto(envData[environment].url);
    await expect(this.signInButton).toBeVisible();
  }

  async expectDiscoverMoreShown() {
    await expect(this.discoverMoreTitle).toBeVisible();
  }

  async countOptions(): Promise<number> {
    await expect(this.discoverMoreOptions.first()).toBeVisible();
    return this.discoverMoreOptions.count();
  }
}
