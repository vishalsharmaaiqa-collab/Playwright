import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage'; // Use only ES6-style import
import { RegisterPage } from './RegisterPage';


export class POManager {
  private loginPage: LoginPage;
  private registerPage: RegisterPage;

  constructor(public page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.registerPage = new RegisterPage(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getRegisterPage() {
    return this.registerPage;
  }
}
