# plan-battery-marks Specification

## Purpose

Says when a battery driven window contact shows its battery level on the plan, so the plan shows a
battery only where one needs attention.

## Requirements

### Requirement: Battery mark of a window contact only when low

On the plan, a window contact SHALL show its battery mark only while its battery level is 25 % or
lower, or not known. Above 25 % the plan SHALL show no battery mark and no battery number for it.
The exact level SHALL stay readable in the contact's detail dialog at every level. Battery marks
of other kinds of devices are not changed.

#### Scenario: Full batteries
- **WHEN** the tool Fenster / Klima shows fourteen window contacts at 100 %
- **THEN** no battery mark is shown on the map

#### Scenario: Low battery
- **WHEN** a window contact reports 20 %
- **THEN** its battery mark with the level is shown at the contact

#### Scenario: At the limit
- **WHEN** a window contact reports 25 %
- **THEN** its battery mark is shown

#### Scenario: Detail
- **WHEN** the user opens the detail of a window contact at 87 %
- **THEN** the dialog shows 87 %

#### Scenario: Unknown level
- **WHEN** a window contact reports no battery level
- **THEN** the plan shows its battery mark in the form used for an unknown level today
