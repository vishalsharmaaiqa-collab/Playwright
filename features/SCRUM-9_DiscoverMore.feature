@SCRUM-9
Feature: SCRUM-9: Discover more - open and close the 2nd option
  As a visitor
  I want to open the 2nd option under "Discover more"
  So that I can read its text in a side panel

  Background:
    Given I open the home page

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-01 @AC1 @High @Positive
  Scenario: TC-01 Discover more list is shown
    Then the Discover more list is shown

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-02 @AC1 @High @Edge
  Scenario: TC-02 Discover more list has more than one option
    Then the Discover more list has more than one option

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-03 @AC2 @High @Positive
  Scenario: TC-03 Open the 2nd option to see the side panel
    When I open the 2nd option under Discover more
    Then the side panel is shown
    And the side panel has text

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-04 @AC2 @Medium @Negative
  Scenario: TC-04 Side panel is not shown before an option is opened
    Given the home page is fully loaded
    Then the side panel is not shown

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-05 @AC3 @High @Positive
  Scenario: TC-05 Close the side panel with the cross button
    Given I open the 2nd option under Discover more
    Then the cross button is shown in the side panel
    When I close the side panel with the cross button
    Then the side panel is not shown

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-06 @AC2 @AC3 @Low @Edge
  Scenario: TC-06 Open the 2nd option again after closing its side panel
    Given I open the 2nd option under Discover more
    And I close the side panel with the cross button
    When I open the 2nd option under Discover more
    Then the side panel is shown
    And the side panel has text

  # Skipped: 'Discover more' not in the app: home page has only Sign In and Skip Sign In; the text is only a Google ad (blocked in fixtures.ts)
  @skip @TC-07 @AC2 @Medium @Edge
  Scenario: TC-07 Opening the 2nd option shows its own side panel and not the 1st option's
    Given I open the 2nd option under Discover more
    And I note the side panel text
    And I close the side panel with the cross button
    When I open the 1st option under Discover more
    Then the side panel text is not the same as the noted text

  # Skipped: on hold, the story does not say what is shown after the side panel is closed (open question on AC3)
  @skip @TC-08 @AC3 @Medium @Edge
  Scenario: TC-08 Discover more list after the side panel is closed
    Given I open the 2nd option under Discover more
    When I close the side panel with the cross button
