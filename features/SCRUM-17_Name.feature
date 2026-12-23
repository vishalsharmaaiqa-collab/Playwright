@SCRUM-17
Feature: SCRUM-17: Enter first and last name in the register form
  As a visitor
  I want to type my first and last name
  So that the form has my full name

  Background:
    Given I open the home page
    And I click the arrow icon button

  @TC-01 @AC1 @High @Positive
  Scenario: TC-01 Type a first name in First Name
    When I enter a first name
    Then the first name field shows the entered first name

  @TC-02 @AC1 @High @Negative
  Scenario: TC-02 Typing a first name does not change Last Name
    Given I enter a last name
    When I enter a first name
    Then the last name field shows the entered last name

  @TC-03 @AC1 @Medium @Edge
  Scenario: TC-03 First name with a space and a hyphen is shown as typed
    When I enter a first name with a space and a hyphen
    Then the first name field shows the entered first name

  @TC-04 @AC2 @High @Positive
  Scenario: TC-04 Type a last name in Last Name
    When I enter a last name
    Then the last name field shows the entered last name

  @TC-05 @AC2 @High @Negative
  Scenario: TC-05 Typing a last name does not change First Name
    Given I enter a first name
    When I enter a last name
    Then the first name field shows the entered first name

  @TC-06 @AC2 @Medium @Edge
  Scenario: TC-06 Last name with a space and an apostrophe is shown as typed
    When I enter a last name with a space and an apostrophe
    Then the last name field shows the entered last name
