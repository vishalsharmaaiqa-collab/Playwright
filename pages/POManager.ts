import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage'; // Use only ES6-style import
import { SCRUM7_RegisterPage } from './SCRUM-7_RegisterPage';
import { SCRUM10_HomePage } from './SCRUM-10_HomePage';


export class POManager {
  private loginPage: LoginPage;
  private scrum7RegisterPage: SCRUM7_RegisterPage;
  private scrum10HomePage: SCRUM10_HomePage;

  constructor(public page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.scrum7RegisterPage = new SCRUM7_RegisterPage(this.page);
    this.scrum10HomePage = new SCRUM10_HomePage(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getSCRUM7_RegisterPage() {
    return this.scrum7RegisterPage;
  }

  getSCRUM10_HomePage() {
    return this.scrum10HomePage;
  }
}
