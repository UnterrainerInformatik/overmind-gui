## ADDED Requirements

### Requirement: Time wheel and closing the editor

On the wheels for hour and minute, "−" SHALL stand above the wheel, beside the smaller neighbour, and "+" below it,
beside the larger one. A held "−" or "+" SHALL go on counting until it is released. A tap beside the editor SHALL NOT
close it; the X and Escape SHALL close it without saving.

#### Scenario: Direction of the buttons
- **WHEN** the wheel shows 05 with 04 above and 06 below, and the user taps the button below
- **THEN** the wheel shows 06

#### Scenario: Held button
- **WHEN** the user holds "+" of the hour at 05
- **THEN** the hour goes on counting until the button is released

#### Scenario: Tap beside the editor
- **WHEN** the user has changed the time and taps beside the editor
- **THEN** the editor stays open with the changed time

#### Scenario: Close without saving
- **WHEN** the user has changed the time and taps the X
- **THEN** the editor closes and the alarm keeps its stored time
