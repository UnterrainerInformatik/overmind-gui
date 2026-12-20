## MODIFIED Requirements

### Requirement: Idle content

While there is no message, the bar SHALL stay at its height, in a neutral colour that does not
read as a warning, and SHALL show at its left end the current date and time in the app's language
(short weekday, day and month, hours and minutes, e.g. "So 20.12. 09:35"), in the bar's secondary
text colour. The time SHALL follow the clock without a reload. The idle bar SHALL show no icon and
no other text; in particular it SHALL NOT say that everything is in order. Tapping the idle bar
SHALL do nothing. While a message is shown, date and time SHALL NOT be shown, so the message keeps
the whole bar.

#### Scenario: No message
- **WHEN** there is no message on Sunday, 20 December, at 09:35
- **THEN** the bar shows "So 20.12. 09:35" at its left end and nothing else, and the page content starts below it

#### Scenario: Minute changes
- **WHEN** the idle bar is shown and the minute changes
- **THEN** the bar shows the new time within a few seconds

#### Scenario: Page without a clock
- **WHEN** the lights page is open and there is no message
- **THEN** date and time can be read in the info bar

#### Scenario: Message shown
- **WHEN** a message is shown
- **THEN** the bar shows the message without date and time

#### Scenario: Tap on the idle bar
- **WHEN** the user taps the idle bar
- **THEN** the page SHALL stay as it is
