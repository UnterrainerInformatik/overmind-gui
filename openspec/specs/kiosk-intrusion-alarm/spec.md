# kiosk-intrusion-alarm Specification

## Purpose

Shows the server's intrusion alarm on every kiosk page: the server raises it when motion, a basement
light or an opened window suggests that someone is in the house while it is set to "Alle WEG", and
every device shows and confirms the same alarm.

## Requirements

### Requirement: Alarm from the server

While kiosk mode is active, the alarm SHALL be the one the server reports: it SHALL be shown while
the server reports at least one entry, with exactly the server's entries, and SHALL NOT be raised
by the device itself. The device SHALL read the server's alarm state when the page starts, after
every reconnect of the live connection and when the display wakes up, and SHALL follow every change
the server announces over the live connection. While the live connection is down, the device SHALL
still read the state at least every 10 seconds. A failed read SHALL keep the last known state and
SHALL NOT show an error. Entry times are UTC and SHALL be shown in local time.

#### Scenario: Trigger seen by the server
- **WHEN** the server adds an entry for motion on the staircase UG-EG at 14:32 local time
- **THEN** every kiosk device SHALL show the intrusion alarm naming the staircase motion with 14:32
  within a few seconds

#### Scenario: Device starts while the alarm is active
- **WHEN** a kiosk page is opened while the server reports two entries
- **THEN** the page SHALL show the alarm with both entries and their original times

#### Scenario: Live connection lost
- **WHEN** the live connection is down and the server adds an entry
- **THEN** the device SHALL show the alarm within 10 seconds

#### Scenario: Server not reachable
- **WHEN** reading the alarm state fails
- **THEN** the device SHALL keep showing what it showed before, without an error message

#### Scenario: Unknown entry kind
- **WHEN** the server reports an entry with a kind the device does not know
- **THEN** the device SHALL still show the alarm and name that entry without a kind text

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

The alarm SHALL stay until it is confirmed on any kiosk device, also when away ends, when the
trigger is over and after a page reload. Confirming SHALL send the confirmation to the server
together with the state the device showed; once the server accepts it, the alarm SHALL disappear on
every kiosk device. If the server reports that the alarm changed since the device last showed it,
or the confirmation fails, the alarm SHALL stay on screen with the server's current entries and
SHALL be confirmable again. A trigger after the confirmation SHALL raise the alarm again when the
server reports it.

#### Scenario: Back home
- **WHEN** the alarm was raised and away is ended without confirming
- **THEN** the message SHALL still be shown

#### Scenario: Reload
- **WHEN** the page reloads while the alarm is not confirmed
- **THEN** the message SHALL be shown again with its original entries and times

#### Scenario: Confirmed on another tablet
- **WHEN** two kiosk devices show the alarm and it is confirmed on one of them
- **THEN** the alarm and its tone SHALL end on both

#### Scenario: New entry while confirming
- **WHEN** a device confirms the alarm while the server has already added an entry that device has
  not shown yet
- **THEN** the alarm SHALL stay on that device and name the new entry too

#### Scenario: Confirmation fails
- **WHEN** the confirmation cannot reach the server
- **THEN** the alarm SHALL be shown again and SHALL be confirmable again

#### Scenario: New trigger after confirming
- **WHEN** the alarm was confirmed and the server reports a new entry for a basement light
- **THEN** the alarm SHALL be raised again and name only that light

### Requirement: Alarm tone

While the alarm is shown, the device SHALL play a repeating alarm tone. It SHALL stop when the
alarm is confirmed on any kiosk device. If the browser does not allow sound before the first touch,
the tone SHALL start with the first touch on the page.

#### Scenario: Tone until confirmed
- **WHEN** the alarm is raised
- **THEN** the tone SHALL repeat until someone confirms the message on a kiosk device

#### Scenario: After a reload
- **WHEN** the page reloads while the alarm is not confirmed and the browser blocks sound
- **THEN** the tone SHALL start when the user first touches the page

### Requirement: Arming countdown

While the house is set to "Alle WEG", every kiosk device SHALL count down to the moment the server
arms the intrusion alarm, starting at the away plan's last switch time (`editedOn`), so all devices
show the same time, also after a reload. While counting, the info bar SHALL show a yellow message
"armed in m:ss" (rounded up to whole seconds); once the time is over, the message SHALL go away and
a red frame SHALL surround the whole screen without blocking touches, until away is switched off.

The length of the countdown SHALL be the arm delay the server sends as `armDelaySeconds` in the
intrusion alarm state (`GET /intrusionalarm` and the `intrusion-alarm` event). While no state with
a positive `armDelaySeconds` has arrived, the countdown SHALL use 5 minutes. The remaining time
SHALL never exceed the delay, also when the device clock runs behind the server's.

#### Scenario: Server delay is used
- **WHEN** the server sends `armDelaySeconds: 60` and the away plan was switched on 20 seconds ago
- **THEN** the info bar SHALL show "armed in 0:40", and the red frame SHALL appear 40 seconds later

#### Scenario: No delay known yet
- **WHEN** no intrusion alarm state has arrived, or it carries no positive `armDelaySeconds`
- **THEN** the countdown SHALL run for 5 minutes from the switch time

#### Scenario: Delay changes while counting
- **WHEN** a newer state brings a different `armDelaySeconds` during the countdown
- **THEN** the remaining time SHALL be computed from the switch time with the new delay

#### Scenario: Away switched off
- **WHEN** the away plan is disabled during the countdown or while armed
- **THEN** the message and the red frame SHALL disappear

### Requirement: Entry delay is shown by pulsing

While the server's intrusion alarm state carries an `entryDelayUntil`, every kiosk device SHALL let the
red frame around the screen pulse, wider than the steady frame, on every kiosk page and without
blocking touches. On the overview the active "Weg" button SHALL pulse red as well and SHALL stay
tappable, like the "daheim" button. The device SHALL NOT show a message, a remaining time or a hint in the
info bar for it and SHALL NOT play a tone.

The pulsing SHALL end as soon as the server's state carries no `entryDelayUntil`, whatever the device
clock says. With reduced motion requested, frame and button SHALL be shown in their red form without
animation. A state without the field SHALL count as no delay.

#### Scenario: Door opened while away
- **WHEN** the house is armed and the server starts an entry delay
- **THEN** within a second the red frame SHALL pulse on every kiosk device and the "Weg" button SHALL
  pulse on the overview, and the info bar SHALL look as before

#### Scenario: Coming home
- **WHEN** the entry delay runs and "daheim" is tapped
- **THEN** pulsing and frame SHALL end, and no alarm SHALL be shown

#### Scenario: Delay is over
- **WHEN** the entry delay ends without "daheim" and the server reports an entry
- **THEN** the frame and the button SHALL be steady again, and the alarm message and tone SHALL start

#### Scenario: Another trigger during the delay
- **WHEN** the entry delay runs and the server reports an entry for the staircase
- **THEN** the alarm message and tone SHALL start while frame and button keep pulsing

#### Scenario: Server without entry delay
- **WHEN** the state has no `entryDelayUntil`
- **THEN** the frame SHALL be steady while armed, as before

#### Scenario: Ordinary browser
- **WHEN** the entry delay runs and the kiosk page is open in an ordinary browser
- **THEN** frame and button SHALL pulse, and the missing panel functions SHALL NOT cause an error

#### Scenario: Reduced motion
- **WHEN** the entry delay runs on a device that requests reduced motion
- **THEN** the wide red frame and the red button SHALL be shown without animation

### Requirement: Panels light up during the entry delay

When an entry delay starts, a wall panel SHALL end its screensaver and switch its display on, and SHALL
keep it lit until the delay ends. Afterwards the panel's own screensaver settings SHALL apply again.

#### Scenario: Dark panel
- **WHEN** a wall panel shows its black screensaver and the server starts an entry delay
- **THEN** the panel SHALL show the pulsing frame within 2 seconds

#### Scenario: Whole delay
- **WHEN** nobody touches or moves in front of the panel during the 60 seconds
- **THEN** the display SHALL stay lit for the whole delay

#### Scenario: Delay ends
- **WHEN** the delay ends and no alarm follows
- **THEN** the screensaver SHALL come back after its usual time
