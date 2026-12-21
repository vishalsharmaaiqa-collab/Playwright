import { Page, Locator, expect } from '@playwright/test';
import envData from '../tests/testdata/env.json';

/** Home page "Discover more" list and its side panel. Not found in the app yet: locators are best guesses. */
export class SCRUM9_DiscoverMorePage {
  readonly list: Locator;
  readonly options: Locator;
  readonly sidePanel: Locator;
  readonly closeButton: Locator;
  readonly skipSignIn: Locator;

  constructor(private page: Page) {
    this.list = page.getByText('Discover more', { exact: true });
    this.options = page.locator('[role="link"][aria-label]');
    this.sidePanel = page.getByRole('dialog');
    this.closeButton = this.sidePanel.getByRole('button', { name: /close/i });
    this.skipSignIn = page.getByRole('button', { name: 'Skip Sign In' });
  }

  async openHome(): Promise<void> {
    await this.page.goto(envData.QA.url);
  }

  async expectHomeLoaded(): Promise<void> {
    await expect(this.skipSignIn).toBeVisible();
  }

  async expectListShown(): Promise<void> {
    await expect(this.list).toBeVisible();
  }

  async expectMoreThanOneOption(): Promise<void> {
    await expect(this.options.nth(1)).toBeVisible();
  }

  /** position is 1-based */
  async openOption(position: number): Promise<void> {
    await this.options.nth(position - 1).click();
  }

  async expectSidePanelShown(): Promise<void> {
    await expect(this.sidePanel).toBeVisible();
  }

  async expectSidePanelHasText(): Promise<void> {
    await expect(this.sidePanel).not.toHaveText('');
  }

  async expectSidePanelHidden(): Promise<void> {
    await expect(this.sidePanel).toBeHidden();
  }

  async expectCloseButtonShown(): Promise<void> {
    await expect(this.closeButton).toBeVisible();
  }

  async closeSidePanel(): Promise<void> {
    await this.closeButton.click();
  }

  async sidePanelText(): Promise<string> {
    await this.expectSidePanelShown();
    return (await this.sidePanel.innerText()).trim();
  }
}
