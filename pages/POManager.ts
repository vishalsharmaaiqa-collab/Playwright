import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage'; // Use only ES6-style import
import { SCRUM7_SCRUM15_RegisterPage } from './SCRUM-7_SCRUM-15_RegisterPage';
import { SCRUM15_HomePage } from './SCRUM-15_HomePage';


export class POManager {
  private loginPage: LoginPage;
  private scrum7Scrum15RegisterPage: SCRUM7_SCRUM15_RegisterPage;
  private scrum15HomePage: SCRUM15_HomePage;

  constructor(public page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.scrum7Scrum15RegisterPage = new SCRUM7_SCRUM15_RegisterPage(this.page);
    this.scrum15HomePage = new SCRUM15_HomePage(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getSCRUM7_SCRUM15_RegisterPage() {
    return this.scrum7Scrum15RegisterPage;
  }

  getSCRUM15_HomePage() {
    return this.scrum15HomePage;
  }
}
