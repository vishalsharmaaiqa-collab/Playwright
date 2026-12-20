import { test, expect } from '@playwright/test';
import { POManager } from '../pages/POManager'; // Adjust the path if needed

test.describe('Login Page Tests', () => {
  let poManager: POManager;

  test.beforeEach(async ({ page }) => {
    poManager = new POManager(page);
    await poManager.getLoginPage().navigateToLoginPage();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    const loginPage = poManager.getLoginPage();
    await loginPage.clickSkipSignIn();
    await loginPage.fillForm();
   // await page.pause();
  });

});
