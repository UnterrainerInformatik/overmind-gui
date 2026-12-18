## MODIFIED Requirements

### Requirement: Panel stays usable during an alarm

The water alarm SHALL use the same bar as every other info bar content, so it SHALL NOT change the bar's height or move the page content when it appears or ends, and it SHALL NOT cover page content or the audio bar. It SHALL stay visible above open dialogs. Tapping it SHALL open the "Melder" page. It SHALL be usable on tablet, mobile and PC widths, and a long text SHALL scroll inside the bar rather than make the page wider.

#### Scenario: Tap on the bar
- **WHEN** the user taps the water alarm on the overview
- **THEN** the "Melder" page SHALL open and the alarm SHALL still be shown

#### Scenario: Tap on the "Melder" page
- **WHEN** the user taps the water alarm while the "Melder" page is open
- **THEN** the page SHALL stay open without an error

#### Scenario: Content not covered
- **WHEN** the water alarm is shown on the overview at 1020 × 590 px
- **THEN** the top tiles SHALL be fully visible below the bar
- **AND** the last row of tiles SHALL be reachable

#### Scenario: Dialog open
- **WHEN** a dialog is open and the sensor gets wet
- **THEN** the water alarm SHALL be visible above the dialog's backdrop

#### Scenario: No alarm
- **WHEN** no water sensor is wet
- **THEN** the info bar SHALL show its idle content or another message, at the same height as during an alarm

#### Scenario: Alarm comes and goes
- **WHEN** the sensor gets wet and later dry again
- **THEN** the page content SHALL NOT move
