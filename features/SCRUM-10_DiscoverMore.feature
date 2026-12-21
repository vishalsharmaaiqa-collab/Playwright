@SCRUM-10
Feature: SCRUM-10: Discover more - open and close the 3rd option
  As a visitor
  I want to open the 3rd option under "Discover more" and close its side panel
  So that I can read its text

  # On hold (not tested yet, open questions in analysis.json): AC2 (side panel text), AC3 (after closing the panel)
  # Open question: the story does not name the page where "Discover more" is shown. The home page is used.

  Background:
    Given I open the home page

  # Skipped: 'Discover more' is not on the home page (Index.html). It is a Google ad on the Register page, and ads are blocked in fixtures.ts, so it cannot be tested
  @TC-01 @AC1 @High @Positive @skip
  Scenario: TC-01 Discover more list is shown
    When I view the Discover more list
    Then the Discover more list is shown

  # Skipped: 'Discover more' is not on the home page (Index.html). It is a Google ad on the Register page, and ads are blocked in fixtures.ts, so it cannot be tested
  @TC-02 @AC1 @High @Edge @skip
  Scenario: TC-02 Discover more list has multiple options
    When I view the Discover more list
    And I count the options under Discover more
    Then the Discover more list has 2 or more options
