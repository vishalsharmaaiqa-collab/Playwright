@SCRUM-6
Feature: SCRUM-6: Skip sign in and open the automation demo site
  As a visitor
  I want to skip sign in
  So that I can open the automation demo site without an account

  Background:
    Given I open the home page

  @TC-01 @AC1 @High @Positive
  Scenario: TC-01 Skip Sign In button is shown on the home page
    Then the Skip Sign In button is shown

  @TC-02 @AC1 @High @Positive
  Scenario: TC-02 Click Skip Sign In to skip sign in
    When I skip sign in
    Then the Skip Sign In button is no longer shown

  @TC-03 @AC2 @High @Positive
  Scenario: TC-03 After skipping sign in the user is on the automation demo site
    When I skip sign in
    Then the Register page is shown

  @TC-04 @AC2 @Medium @Edge
  Scenario: TC-04 Automation demo site opens in the same tab
    When I skip sign in
    Then no new tab is opened
    And the Register page is shown

  @TC-05 @AC1 @AC2 @Medium @Negative
  Scenario: TC-05 Without skipping sign in the automation demo site is not shown
    Then the Register page is not shown

  @TC-06 @AC2 @Low @Edge
  Scenario: TC-06 Refresh the automation demo site after skipping sign in
    Given I have skipped sign in
    When I refresh the page
    Then the Register page is shown

  @TC-07 @AC3 @High @Positive
  Scenario: TC-07 Close any pop-up that appears after skipping sign in
    Given I have skipped sign in
    When I close any pop-up that is shown
    Then no pop-up is shown

  @TC-08 @AC2 @AC3 @Medium @Edge
  Scenario: TC-08 Register page is still shown after any pop-up is closed
    Given I have skipped sign in
    When I close any pop-up that is shown
    Then the Register page is shown
