## ADDED Requirements

### Requirement: Inline display

A multi-state panel SHALL support an inline display, chosen per instance, that shows the panel's
label and below it one button per configured state, side by side in declaration order, each with
the state's icon (if it has one) and label. The active state's button SHALL be marked by fill
colour and by weight of the label, and SHALL carry the pressed state for assistive technology; a
state with its own colours (`colorSelected`, `colorSelectedIcon`) SHALL use them when it is
active. Tapping a state's button SHALL run the transition flow of the requirement "State
transition flow" at once, without the picker dialog; tapping the active state SHALL dispatch
nothing. As in the collapsed display, the marking SHALL change only when the resolver reports the
new state. While a transition is running, further taps on the same panel SHALL be ignored. Each
state button SHALL be at least 44 px high and 56 px wide. Without the inline display the panel
SHALL behave as before (collapsed panel and picker dialog).

#### Scenario: One tap to leave
- **WHEN** the panel "Alle" is shown inline in state "daheim" and the user taps "WEG"
- **THEN** the action of "WEG" is dispatched without a dialog opening
- **AND** "WEG" is marked as active once the resolver reports it

#### Scenario: Between two overrides
- **WHEN** "RAUF" is active on the inline panel "Rollos 1.Stock" and the user taps "RUNTER"
- **THEN** the off action of "RAUF" is awaited first, then the on action of "RUNTER"

#### Scenario: Tap on the active state
- **WHEN** the user taps the button of the state that is already active
- **THEN** nothing is dispatched

#### Scenario: Double tap
- **WHEN** the user taps "WEG" twice in quick succession
- **THEN** the actions are dispatched once

#### Scenario: Own colour of a state
- **WHEN** "WEG" is active on the inline panel "Alle"
- **THEN** its button is shown in the state's red

#### Scenario: Not by colour alone
- **WHEN** the inline panel is viewed in greyscale
- **THEN** the active state can still be told from the others

#### Scenario: Collapsed display unchanged
- **WHEN** a panel is used without the inline display
- **THEN** it shows the active state only and opens the picker dialog on tap
