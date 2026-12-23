@SCRUM-15
Feature: SCRUM-15: Open the Home tab
  As a visitor
  I want to click the Home tab
  So that I am taken to the Home page

  Background:
    Given I open the register form

  @TC-01 @AC1 @AC2 @High @Positive
  Scenario: TC-01 Click the Home tab to open the Home page
    When I click the Home tab
    Then the Home page is shown
    And the Home tab is shown as the current tab

  @TC-02 @AC1 @AC2 @Medium @Negative
  Scenario: TC-02 Without clicking the Home tab the Home page is not shown
    Then the Home page is not shown
    And the Home tab is not shown as the current tab

  @TC-03 @AC1 @AC2 @Low @Edge
  Scenario: TC-03 Refresh the Home page after clicking the Home tab
    Given I click the Home tab
    When I refresh the page
    Then the Home page is shown
    And the Home tab is shown as the current tab
