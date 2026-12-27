## MODIFIED Requirements

### Requirement: Type scale

Text SHALL be set in one of seven sizes: 12, 14, 16, 20, 24, 28 and 48 px. The size of 48 px SHALL be used only for
the chosen digits of a time entry. No text SHALL be smaller than 12 px. The page SHALL NOT use any other text size,
except where a component of the UI library sets the size of its own text (buttons, inputs).

#### Scenario: Sizes in use
- **WHEN** any page is open at 1024x600
- **THEN** every text on it has a computed font size of 12, 14, 16, 20, 24, 28 or 48 px, apart from the
  exception named above

#### Scenario: Smallest text
- **WHEN** the plans list shows the id next to a plan's name, or a classic list shows a timestamp
- **THEN** that text is at least 12 px

#### Scenario: Time entry
- **WHEN** the editor of a wake alarm is open
- **THEN** the chosen hour and minute are 48 px and no other text on the page is
