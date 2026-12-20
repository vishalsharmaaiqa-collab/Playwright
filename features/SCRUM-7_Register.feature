@SCRUM-7
Feature: SCRUM-7: Register the form and submit
  As a user
  I want to fill in the register form and submit it
  So that I can register on the automation demo site

  Background:
    Given I open the register form

  @TC-01 @AC1 @High @Positive
  Scenario: TC-01 Register form is shown with its fields
    Then the register form is shown
    And every register form field is shown

  @TC-02 @AC1 @High @Positive
  Scenario: TC-02 Fill in every field of the register form with valid data
    When I fill in every register form field with valid data
    Then each register form field shows the value that was entered

  @TC-03 @AC1 @Medium @Edge
  Scenario: TC-03 Change a value already entered in a register form field
    Given I have filled in every register form field with valid data
    When I change the first name to another valid value
    Then the first name field shows only the new value
    And the other register form fields keep their values

  @TC-04 @AC2 @High @Positive
  Scenario: TC-04 Submit the register form filled with valid data
    Given I have filled in every register form field with valid data
    When I submit the register form
    Then the register form is submitted
