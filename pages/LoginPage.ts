import { Page, Locator, expect } from '@playwright/test';
import envData from '../tests/testdata/env.json';  // Import the environment data

export class LoginPage {
  private page: Page;
  private usernameInput: Locator;
  private passwordInput: Locator;
  private loginButton: Locator;
  private errorMessage: Locator;
  // Arrow icon next to the email box on the home page. Its only accessible name is the image's "logo".
  private readonly arrowButton: Locator;


  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username'); // Update selector as per your app
    this.passwordInput = page.locator('#password'); // Update selector as per your app
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.error-message'); // Example selector
    this.arrowButton = page.getByRole('link', { name: 'logo' });
  }

  
  async navigateToLoginPage() {
    // Dynamically choose the URL based on the environment
    const environment = process.env.ENVIRONMENT || 'QA';  // Default to 'QA'
    const env = envData[environment];  // Fetch the environment data
    await this.page.goto(env.url);  // Navigate to the full URL
  }

   // Function to click the "Skip Sign In" button directly based on text
   async clickSkipSignIn() {
    // Use the built-in text selector to find the button by its text and click it
    //await this.page.locator('button:text("Skip Sign In")').click();
    const buttonByExactText = await this.page.getByRole('button', { name: 'Skip Sign In' });
    await expect(buttonByExactText).toBeVisible();
    await buttonByExactText.click();
    
  }


  async clickArrowButton() {
    await this.arrowButton.click();
  }

  async fillForm(){
    // Fill input using placeholder
  await this.page.getByPlaceholder('First Name').fill('Vishal');
  await this.page.getByPlaceholder('Last Name').fill('sharma');
  await this.page.locator('input[type="email"]').fill('Test@gmail.com');
  await this.page.locator('input[type="tel"]').fill('1111111111');
  await this.page.locator('//input[@type="radio"]').first().click();
   // Select the option with value="option2"
     // Click the dropdown to activate the textbox
  await this.page.locator('#select2-country-container').click();
  // Wait for the option and click it
  await this.page.locator('.select2-results__option', { hasText: 'India' }).click();
  
  }

//   async enterUsername(username: string) {
//     await this.usernameInput.fill(username);
//   }

//   async enterPassword(password: string) {
//     await this.passwordInput.fill(password);
//   }

//   async clickLogin() {
//     await this.loginButton.click();
//   }

//   async login(username: string, password: string) {
//     await this.enterUsername(username);
//     await this.enterPassword(password);
//     await this.clickLogin();
//   }

//   async getErrorMessage() {
//     const text = await this.errorMessage.textContent();
//     return text ?? '';
//   }

}
