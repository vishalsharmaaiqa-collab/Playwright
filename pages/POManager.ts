import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage'; // Use only ES6-style import
import { SCRUM7_RegisterPage } from './SCRUM-7_RegisterPage';


export class POManager {
  private loginPage: LoginPage;
  private scrum7RegisterPage: SCRUM7_RegisterPage;

  constructor(public page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.scrum7RegisterPage = new SCRUM7_RegisterPage(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getSCRUM7_RegisterPage() {
    return this.scrum7RegisterPage;
  }
}
