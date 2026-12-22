@SCRUM-10
Feature: SCRUM-10: Discover more - open and close the 3rd option
  As a visitor
  I want to open the 3rd option under "Discover more"
  So that I can read its text in a side panel

  Background:
    Given I open the page with the Discover more list

  @TC-01 @AC1 @AC2 @High @Positive
  Scenario: TC-01 Discover more list is shown with its options
    Then the Discover more list is shown with at least 3 options
    And the side panel is not shown

  @TC-02 @AC1 @Low @Edge
  Scenario: TC-02 Discover more list is still shown after a page refresh
    When I refresh the page
    Then the Discover more list is shown with at least 3 options

  @TC-03 @AC2 @High @Positive
  Scenario: TC-03 Open the 3rd option to see a side panel with text
    When I open the 3rd Discover more option
    Then the side panel is shown with text

  @TC-04 @AC2 @Medium @Negative
  Scenario: TC-04 3rd option does not open in a new tab
    When I open the 3rd Discover more option
    Then no new tab is opened

  @TC-05 @AC3 @High @Positive
  Scenario: TC-05 Close the side panel with the cross button
    Given I open the 3rd Discover more option
    When I close the side panel with the cross button
    Then the side panel is not shown

  @TC-06 @AC2 @AC3 @Medium @Edge
  Scenario: TC-06 Open the 3rd option again after closing its side panel
    Given I open the 3rd Discover more option
    And I close the side panel with the cross button
    When I open the 3rd Discover more option
    Then the side panel is shown with text

  @TC-07 @AC3 @Low @Negative
  Scenario: TC-07 Closed side panel does not come back after a page refresh
    Given I open the 3rd Discover more option
    And I close the side panel with the cross button
    When I refresh the page
    Then the side panel is not shown
