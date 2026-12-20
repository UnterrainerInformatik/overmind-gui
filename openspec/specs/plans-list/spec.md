# plans-list Specification

## Purpose
Shows the plans of the installation in words a person reads: which plan wins over which, when a
plan runs, and a way to find a plan by name.

## Requirements

### Requirement: Priority as a rank

The plans list SHALL show a plan's priority as a rank instead of the stored number: the plans with
the highest stored priority have rank 1, those with the next lower value rank 2, and so on; plans
with the same stored priority share a rank. The stored number SHALL still be available on demand
(as the row's hint and for assistive technology). The order of the list SHALL stay the order of
the server.

#### Scenario: Highest priority
- **WHEN** the plan with the highest stored priority is shown
- **THEN** its row says "Rang 1" and not the stored number

#### Scenario: Shared rank
- **WHEN** nine plans have the stored priority 999999
- **THEN** all nine show the same rank

#### Scenario: Stored number on demand
- **WHEN** the pointer rests on a rank
- **THEN** the stored priority is shown

### Requirement: Schedule as a sentence

A plan with a schedule SHALL show it as a sentence in the app's language instead of the cron
expression, for its on time and its off time: a daily time as "täglich 11:00", every minute as
"jede Minute", a restriction to months or weekdays named with it ("täglich 07:30, April bis
September"). An expression the GUI cannot put into a sentence SHALL be shown as it is stored. A
plan without a schedule SHALL show none.

#### Scenario: Daily
- **WHEN** a plan has the on schedule `0 11 * * *`
- **THEN** its row says "täglich 11:00"

#### Scenario: Months
- **WHEN** a plan has the schedule `30 7 * 4,5,6,7,8,9 *`
- **THEN** its row says "täglich 07:30, April bis September"

#### Scenario: On and off
- **WHEN** a plan has an on schedule at 19:00 and an off schedule at 23:00
- **THEN** its row names both times and which is which

#### Scenario: Not readable
- **WHEN** a plan has an expression with a step value the GUI does not put into words
- **THEN** the expression is shown as stored

#### Scenario: English
- **WHEN** the app's language is English
- **THEN** the sentence is in English ("daily 11:00")

### Requirement: Search and readable rows

The plans list SHALL have a search field that narrows the list to the plans whose name or number
contains the text, ignoring upper and lower case, together with the existing choice between
active and all plans. Each row SHALL show the plan's name, its number in at least 12 px, whether
it is active by more than colour, and the control that switches it. Switching a plan SHALL work
as before.

#### Scenario: Search
- **WHEN** the user types "rollo"
- **THEN** only plans with "Rollo" in their name are shown

#### Scenario: Active only with search
- **WHEN** "aktiv" is chosen and the user types a name of a plan that is not active
- **THEN** the list says that nothing matches

#### Scenario: Switch a plan
- **WHEN** the user uses the switch control of a row
- **THEN** the plan changes between active and not active and the row shows the new state
