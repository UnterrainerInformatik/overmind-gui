# kiosk-intrusion-alarm Specification

## Purpose

Raises an alarm on every kiosk page when motion, a basement light or an opened window suggests that
someone is in the house while it is set to "Alle WEG".

## Requirements

### Requirement: Armed while away

While kiosk mode is active, the intrusion alarm SHALL be armed from 5 minutes after the house was
set to away ("Alle WEG") until away ends. The 5 minutes SHALL count from the moment away was set,
no matter on which device or with which switch, so that a page reload SHALL NOT restart them. While
it is not armed, no trigger SHALL raise the alarm.

#### Scenario: Leaving the house
- **WHEN** the house is set to away and motion is reported on the staircase UG-EG 2 minutes later
- **THEN** no intrusion alarm SHALL be raised

#### Scenario: Armed
- **WHEN** the house was set to away 6 minutes ago and motion is reported on the staircase UG-EG
- **THEN** the intrusion alarm SHALL be raised

#### Scenario: Reload during the 5 minutes
- **WHEN** the house was set to away 4 minutes ago, the page reloads, and motion is reported 2 minutes later
- **THEN** the intrusion alarm SHALL be raised

#### Scenario: Not away
- **WHEN** the house is not set to away and motion is reported in the basement
- **THEN** no intrusion alarm SHALL be raised

### Requirement: Triggers

While armed, each of these changes SHALL raise the alarm:
- an enabled motion sensor on one of the staircases (UG-EG or EG-OG) or in a basement room changes
  to reporting motion,
- an enabled basement light changes from off to on,
- an enabled door or window contact other than the entrance door changes from closed to open or
  tilted, or from tilted to open.

Motion sensors in ground-floor and upper-floor rooms SHALL NOT raise it. A state that is already
there when the alarm is armed or when the page loads SHALL NOT raise it; only a change seen while
armed SHALL. A device without a readable value SHALL NOT raise it and SHALL NOT cause an error.

#### Scenario: Basement light switched on
- **WHEN** the alarm is armed and the light of the workshop switches on
- **THEN** the intrusion alarm SHALL be raised and name the workshop light

#### Scenario: Window tilted
- **WHEN** the alarm is armed and the bathroom window is tilted
- **THEN** the intrusion alarm SHALL be raised and name the bathroom window

#### Scenario: Entrance door
- **WHEN** the alarm is armed and the entrance door is opened
- **THEN** no intrusion alarm SHALL be raised

#### Scenario: Robot vacuum on the ground floor
- **WHEN** the alarm is armed and the motion sensor of the wardrobe on the ground floor reports motion
- **THEN** no intrusion alarm SHALL be raised

#### Scenario: Light left on
- **WHEN** a basement light is on when the alarm is armed and stays on
- **THEN** no intrusion alarm SHALL be raised

#### Scenario: Window already open
- **WHEN** a window is open when the alarm is armed and stays open
- **THEN** no intrusion alarm SHALL be raised by it

### Requirement: Alarm message

A raised alarm SHALL show a red, blinking, confirmable message in the info bar on every kiosk page.
It SHALL name every trigger with the time it first happened, in the order they happened, in the
selected language; the same device triggering again SHALL NOT add a second entry. Only the water
alarm SHALL be shown before it. Tapping the message outside the confirm button SHALL open the
detectors page.

#### Scenario: Two triggers
- **WHEN** motion is reported on the staircase UG-EG at 14:32 and the bathroom window is opened at 14:33
- **THEN** the message SHALL name the staircase motion with 14:32 and then the bathroom window with 14:33

#### Scenario: Open windows message at the same time
- **WHEN** the intrusion alarm and the open-window message are both active
- **THEN** the bar SHALL show the intrusion alarm and count the other one as waiting

#### Scenario: Water alarm at the same time
- **WHEN** the intrusion alarm and the water alarm are both active
- **THEN** the bar SHALL show the water alarm

### Requirement: Alarm stays until confirmed

The alarm SHALL stay until it is confirmed on the device, also when away ends, when the trigger is
over and after a page reload. Confirming SHALL clear all its entries on that device. A trigger after
the confirmation SHALL raise the alarm again while the house is still armed.

#### Scenario: Back home
- **WHEN** the alarm was raised and away is ended without confirming
- **THEN** the message SHALL still be shown

#### Scenario: Reload
- **WHEN** the page reloads while the alarm is not confirmed
- **THEN** the message SHALL be shown again with its original entries and times

#### Scenario: New trigger after confirming
- **WHEN** the alarm was confirmed and a basement light switches on while the alarm is still armed
- **THEN** the alarm SHALL be raised again and name only that light

### Requirement: Alarm tone

While an alarm is not confirmed, the device SHALL play a repeating alarm tone. It SHALL stop when
the alarm is confirmed on that device. If the browser does not allow sound before the first touch,
the tone SHALL start with the first touch on the page.

#### Scenario: Tone until confirmed
- **WHEN** the alarm is raised
- **THEN** the tone SHALL repeat until the user confirms the message

#### Scenario: After a reload
- **WHEN** the page reloads while the alarm is not confirmed and the browser blocks sound
- **THEN** the tone SHALL start when the user first touches the page
