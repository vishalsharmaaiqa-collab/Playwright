import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage'; // Use only ES6-style import
import { SCRUM7_RegisterPage } from './SCRUM-7_RegisterPage';
import { SCRUM6_HomePage } from './SCRUM-6_HomePage';


export class POManager {
  private loginPage: LoginPage;
  private scrum7RegisterPage: SCRUM7_RegisterPage;
  private scrum6HomePage: SCRUM6_HomePage;

  constructor(public page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.scrum7RegisterPage = new SCRUM7_RegisterPage(this.page);
    this.scrum6HomePage = new SCRUM6_HomePage(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getSCRUM7_RegisterPage() {
    return this.scrum7RegisterPage;
  }

  getSCRUM6_HomePage() {
    return this.scrum6HomePage;
  }
}
