# kiosk-info-bar Specification

## Purpose

A permanent info line at the top of every kiosk page that shows the most important current message
of the house (the water alarm today, energy hints later) and stays empty when there is none.

## Requirements

### Requirement: Permanent bar on every kiosk page

While kiosk mode is active, the app SHALL show the info bar at the top of the viewport on every
route, whether or not there is a message. The bar SHALL be at most 32 px high, show its icon and
text on one line, vertically centred. A long text SHALL neither wrap nor make the page wider. Outside kiosk mode the bar SHALL NOT be shown.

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
- **THEN** the text SHALL stay on one line and scroll, and the page SHALL NOT scroll sideways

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

### Requirement: Messages with severity, pulsing, icon and text

A message SHALL consist of a severity (info, success, warning or error), whether it pulses, an
icon, a text, optionally a kiosk page to open on tap, and whether it can be confirmed. The severity SHALL set the bar's colour:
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

All active messages SHALL be kept in a list; a new message SHALL NOT remove or replace the message
of another source. The bar SHALL show one of them: red (error) before yellow (warning) before green
(success) before grey (info); at equal severity, the one with the higher priority; at equal
priority, the older one. An update of a message SHALL keep its place. When the shown message is
withdrawn or confirmed, the next one by the same order SHALL be shown. While more messages are
waiting, the bar SHALL show how many.

#### Scenario: Warning and success at the same time
- **WHEN** a warning and a success message are active
- **THEN** the bar SHALL show the warning, whatever their priorities

#### Scenario: Higher message withdrawn
- **WHEN** the shown message is withdrawn while another message is active
- **THEN** the bar SHALL show the other message

#### Scenario: Second message of the same colour
- **WHEN** a yellow message is shown and another yellow message of equal priority arrives
- **THEN** the first one SHALL stay and the bar SHALL show that one more is waiting

#### Scenario: Red arrives during yellow
- **WHEN** a yellow message is shown and a red one arrives
- **THEN** the bar SHALL show the red one, and the yellow one again once the red one is gone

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

### Requirement: Long text scrolls

A text that does not fit the bar SHALL run through it from right to left in an endless loop, at a
constant speed that does not depend on the text's length and that can be read comfortably (about 15
characters per second). It SHALL stand still briefly before it starts. Icon, counter and confirm
button SHALL stay in place. A text that fits SHALL NOT move and SHALL be shown centred together
with its icon in the room left of counter and confirm button. With `prefers-reduced-motion` a long
text SHALL end in an ellipsis instead.

#### Scenario: Many open windows
- **WHEN** a message names more windows than fit the bar at 1020 px width
- **THEN** the text SHALL scroll until every name has been visible, and then start over

#### Scenario: Short text
- **WHEN** the text fits the bar
- **THEN** it SHALL stand still, centred together with its icon

#### Scenario: Width changes
- **WHEN** the device is turned so that a scrolling text now fits
- **THEN** it SHALL stop scrolling without a reload

#### Scenario: Reduced motion for a long text
- **WHEN** the device asks for reduced motion and the text does not fit
- **THEN** the text SHALL NOT move and SHALL end in an ellipsis

### Requirement: Confirm button

While the shown message can be confirmed, the bar SHALL show a confirm button at its far right, over
the bar's full height. Tapping it SHALL remove only this message on this device, show the next one,
and SHALL NOT open the message's target page. A message that cannot be confirmed SHALL have no
button. The button SHALL also work while a dialog is open.

#### Scenario: Confirm
- **WHEN** two confirmable messages are active and the user taps the button
- **THEN** the shown one SHALL disappear, the other one SHALL be shown, and the page SHALL stay open

#### Scenario: Water alarm
- **WHEN** the water alarm is shown
- **THEN** there SHALL be no confirm button

#### Scenario: Dialog open
- **WHEN** a dialog is open and the user taps the button
- **THEN** the message SHALL be confirmed and the dialog SHALL stay open

### Requirement: Warnings light up the panel

When a message of severity warning or error appears, a wall panel SHALL end its screensaver and switch
its display on within 2 seconds, at any time of day and on every kiosk page, also when the bar shows
another message. The water alarm and the intrusion alarm SHALL keep the display lit until they are
withdrawn or confirmed; every other warning or error SHALL keep it lit until it is withdrawn or
confirmed, but at most 10 minutes. Afterwards the panel's own screensaver settings SHALL apply again.

A changed text of a message that is already active SHALL NOT start the time anew. Messages of severity
info and success SHALL NOT wake the panel. In a browser without the panel functions nothing SHALL happen
and no error SHALL occur.

#### Scenario: Water alarm at night
- **WHEN** the panel shows its black screensaver at 03:00 and the water alarm appears
- **THEN** the display SHALL light up and show the red bar until the alarm ends

#### Scenario: Window left open
- **WHEN** the house is set to away with a window open and nobody confirms the message
- **THEN** the display SHALL be lit for 10 minutes, and the screensaver SHALL come back after that

#### Scenario: Second warning
- **WHEN** the display went dark again with the window message still active and the intrusion alarm appears
- **THEN** the display SHALL light up again

#### Scenario: Countdown
- **WHEN** the arming countdown updates its text every second
- **THEN** the display SHALL stay lit until the countdown ends, and the limit SHALL count from its start

#### Scenario: Confirmed
- **WHEN** the only warning is confirmed
- **THEN** the screensaver SHALL come back after its usual time

#### Scenario: Green message
- **WHEN** a success message appears while the panel is dark
- **THEN** the panel SHALL stay dark

#### Scenario: Phone
- **WHEN** a warning appears while the kiosk page is open on a phone
- **THEN** the bar SHALL show it as before, without an error
