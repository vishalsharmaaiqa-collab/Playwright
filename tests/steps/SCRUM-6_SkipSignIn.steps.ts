// Step code for features/SCRUM-6_SkipSignIn.feature
import { Given, When, Then } from './fixtures';

Given('I open the home page', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().open();
});

Given('I have skipped sign in', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().clickSkipSignIn();
});

When('I skip sign in', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().clickSkipSignIn();
});

When('I refresh the page', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().refresh();
});

When('I close any pop-up that is shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().closePopUpIfShown();
});

Then('the Skip Sign In button is shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().expectSkipSignInShown();
});

Then('the Skip Sign In button is no longer shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().expectSkipSignInHidden();
});

Then('the Register page is shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().expectRegisterPage(true);
});

Then('the Register page is not shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().expectRegisterPage(false);
});

Then('no new tab is opened', async ({ poManager }) => {
  poManager.getSCRUM6_HomePage().expectNoNewTab();
});

Then('no pop-up is shown', async ({ poManager }) => {
  await poManager.getSCRUM6_HomePage().expectNoPopUp();
});
