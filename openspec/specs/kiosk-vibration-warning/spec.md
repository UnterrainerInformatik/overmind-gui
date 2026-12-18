# kiosk-vibration-warning Specification

## Purpose
Warns on every kiosk page when a window contact reports a vibration, and keeps the warning until
someone has confirmed it.

## Requirements

### Requirement: Warning on vibration

While kiosk mode is active and an enabled door or window contact other than the entrance door
changes to reporting a vibration, the info bar SHALL receive a yellow, non-blinking, confirmable
message with the contact's name and the time, whether or not the house is set to away. A contact
without a vibration value SHALL NOT cause a warning or an error. A vibration already reported when
the page loads SHALL NOT cause a new warning.

#### Scenario: Window vibrates
- **WHEN** the contact "Kontakt Fenster Bad" reports a vibration at 14:05
- **THEN** within 5 s of the server sending it, the info bar SHALL be yellow and name "Fenster Bad" and 14:05

#### Scenario: Short vibration
- **WHEN** the contact reports a vibration and its end within one second
- **THEN** the warning SHALL still be shown

#### Scenario: Entrance door
- **WHEN** the entrance door's contact reports a vibration
- **THEN** no warning SHALL be shown

### Requirement: Warning stays until confirmed

The warning SHALL stay until the user confirms it, also when the contact stops reporting the
vibration and after a page reload. Each window SHALL have at most one warning; another vibration of
the same window SHALL update its time. Warnings of different windows SHALL all be kept. A vibration
after confirmation SHALL warn again.

#### Scenario: Vibration ends
- **WHEN** the contact reports no vibration any more and the warning was not confirmed
- **THEN** the warning SHALL still be shown

#### Scenario: Two windows
- **WHEN** two windows vibrate one after the other and the user confirms the shown warning
- **THEN** the warning of the other window SHALL be shown

#### Scenario: Reload
- **WHEN** the page reloads while a warning is not confirmed
- **THEN** the warning SHALL be shown again with its original time
