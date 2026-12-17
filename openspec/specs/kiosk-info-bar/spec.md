# kiosk-info-bar Specification

## Purpose

A permanent info line at the top of every kiosk page that shows the most important current message
of the house (the water alarm today, energy hints later) and the date and time when there is none.

## Requirements

### Requirement: Permanent bar on every kiosk page

While kiosk mode is active, the app SHALL show the info bar at the top of the viewport on every
route, whether or not there is a message. The bar SHALL be at most 32 px high, show its icon and
text on one line, vertically centred, and cut a long text off with an ellipsis instead of wrapping
or making the page wider. Outside kiosk mode the bar SHALL NOT be shown.

#### Scenario: Kiosk page without a message
- **WHEN** a kiosk page is open and there is no message
- **THEN** the info bar SHALL be shown at the top, at most 32 px high

#### Scenario: Change of page
- **WHEN** the user opens another kiosk page, including the audio page
- **THEN** the info bar SHALL stay visible at the same place and height

#### Scenario: Not in kiosk mode
- **WHEN** a page is open outside kiosk mode
- **THEN** no info bar SHALL be shown

#### Scenario: Long text on a phone
- **WHEN** a message text is longer than the bar at 360 px width
- **THEN** the text SHALL end in an ellipsis on one line and the page SHALL NOT scroll sideways

### Requirement: Idle content

While there is no message, the bar SHALL show the weekday, the date and the current time (hours and
minutes) in the selected language, in a neutral colour that does not read as a warning. The time
SHALL follow the clock within a minute. Tapping the idle bar SHALL do nothing.

#### Scenario: Idle bar in German
- **WHEN** the language is German, there is no message and it is Thursday, 17 December 2026, 14:05
- **THEN** the bar SHALL show that weekday, date and time in German, e.g. "Donnerstag, 17. Dezember · 14:05"

#### Scenario: Minute passes
- **WHEN** the idle bar shows 14:05 and the clock reaches 14:06
- **THEN** the bar SHALL show 14:06 within a minute, without a reload

#### Scenario: Tap on the idle bar
- **WHEN** the user taps the idle bar
- **THEN** the page SHALL stay as it is

### Requirement: Messages with severity, pulsing, icon and text

A message SHALL consist of a severity (info, success, warning or error), whether it pulses, an
icon, a text and optionally a kiosk page to open on tap. The severity SHALL set the bar's colour:
info neutral or blue, success green, warning amber, error red; text and icon SHALL stay readable on
each colour. A pulsing message SHALL alternate the background between a bright and a dark shade of
its colour; with `prefers-reduced-motion` it SHALL be shown in the solid colour instead. Tapping a
message with a target page SHALL open that page; tapping one without a target, or while the target
page is already open, SHALL do nothing and SHALL NOT cause an error.

#### Scenario: Success message
- **WHEN** a producer shows a success message "Alles optimal" with no pulsing
- **THEN** the bar SHALL be green, not pulsing, and show the icon and "Alles optimal"

#### Scenario: Message ends
- **WHEN** the only message is withdrawn by its producer
- **THEN** the bar SHALL return to the idle content without a reload and without a change of height

#### Scenario: Reduced motion
- **WHEN** a pulsing message is shown and the device asks for reduced motion
- **THEN** the bar SHALL be shown in the solid colour without animation

#### Scenario: Tap with a target
- **WHEN** a message with the target "Melder" is shown and the user taps the bar on the overview
- **THEN** the "Melder" page SHALL open and the bar SHALL still be shown

### Requirement: One message at a time, by priority

When several messages are active, the bar SHALL show the one with the highest priority; at equal
priority, the more severe one; at equal severity, the most recent one. When it is withdrawn, the
next one by the same order SHALL be shown.

#### Scenario: Warning and success at the same time
- **WHEN** a warning and a success message of equal priority are active
- **THEN** the bar SHALL show the warning

#### Scenario: Higher message withdrawn
- **WHEN** the shown message is withdrawn while another message is active
- **THEN** the bar SHALL show the other message

### Requirement: Every kiosk page fits below the bar

The page content SHALL start below the bar on every kiosk page. Parts fixed to the top edge,
parts whose height is computed from the viewport, and dialogs SHALL leave room for the bar's
height, so that the bar covers nothing and nothing is pushed below the bottom edge of the
viewport. The bar SHALL stay visible above open dialogs and menus. Its height SHALL be the same
with and without a message, so a message coming or going SHALL NOT move the page content.

#### Scenario: Overview on the tablet
- **WHEN** the overview is open at 1020 × 590 px
- **THEN** the top tiles SHALL be fully visible below the bar
- **AND** the last row of tiles and the audio bar SHALL be reachable without anything hidden behind the info bar

#### Scenario: Pages with their own height
- **WHEN** the audio page, the events page with its timeline, the migrations page or the Personen live video is open at 1020 × 590 px
- **THEN** no part of the page SHALL be under the info bar or below the bottom edge of the viewport

#### Scenario: Message comes and goes
- **WHEN** a message appears and later disappears on any kiosk page
- **THEN** the page content SHALL NOT move

#### Scenario: Dialog open
- **WHEN** a dialog is open on a kiosk page
- **THEN** the info bar SHALL be visible above the dialog's backdrop and the dialog SHALL be laid out below the bar
