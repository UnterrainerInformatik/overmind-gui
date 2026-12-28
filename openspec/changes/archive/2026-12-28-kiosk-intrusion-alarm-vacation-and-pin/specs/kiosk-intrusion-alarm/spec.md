## MODIFIED Requirements

### Requirement: Arming countdown

While the server reports the house as empty, by "Weg" or by "Urlaub", every kiosk device SHALL count
down to the moment the server arms the intrusion alarm, starting at the time the server sends as
`awaySince`, so all devices show the same time, also after a reload. While counting, the info bar
SHALL show a yellow message that names the mode and "armed in m:ss" (rounded up to whole seconds);
with both modes on it SHALL name "Urlaub". The message SHALL go away once the time is over or the
server reports the alarm as armed. While the server reports the alarm as armed, a red frame SHALL
surround the whole screen without blocking touches. Switching the second mode on or off while the
other one stays on SHALL NOT start a new countdown.

The length of the countdown SHALL be the arm delay the server sends as `armDelaySeconds` in the
intrusion alarm state (`GET /intrusionalarm` and the `intrusion-alarm` event). While no state with
a positive `armDelaySeconds` has arrived, the countdown SHALL use 5 minutes. The remaining time
SHALL never exceed the delay, also when the device clock runs behind the server's.

#### Scenario: Server delay is used
- **WHEN** the server sends `armDelaySeconds: 60` and `awaySince` lies 20 seconds back
- **THEN** the info bar SHALL show "armed in 0:40", and the red frame SHALL appear once the server reports the alarm as armed

#### Scenario: No delay known yet
- **WHEN** no intrusion alarm state has arrived, or it carries no positive `armDelaySeconds`
- **THEN** the countdown SHALL run for 5 minutes from `awaySince`

#### Scenario: Delay changes while counting
- **WHEN** a newer state brings a different `armDelaySeconds` during the countdown
- **THEN** the remaining time SHALL be computed from `awaySince` with the new delay

#### Scenario: Away switched off
- **WHEN** the last of the two modes is ended during the countdown or while armed
- **THEN** the message and the red frame SHALL disappear

#### Scenario: Vacation
- **WHEN** "Urlaub" is switched on while "Weg" is off
- **THEN** the info bar SHALL count down naming "Urlaub", and the red frame SHALL follow

#### Scenario: Weg off during a vacation
- **WHEN** both modes are on, the house is armed and "Weg" alone is ended
- **THEN** the red frame SHALL stay and no countdown SHALL start

### Requirement: Entry delay is shown by pulsing

While the server's intrusion alarm state carries an `entryDelayUntil`, every kiosk device SHALL let the
red frame around the screen pulse, wider than the steady frame, on every kiosk page and without
blocking touches. On the overview the active "Weg" button, or during a vacation the tile "Urlaub",
SHALL pulse red as well and SHALL stay tappable, like the "daheim" button. The device SHALL NOT show a message, a remaining time or a hint in the
info bar for it and SHALL NOT play a tone.

The frame SHALL NOT cover the text of the info bar. The pulsing SHALL end as soon as the server's state carries no `entryDelayUntil`, whatever the device
clock says. With reduced motion requested, frame and button SHALL be shown in their red form without
animation. A state without the field SHALL count as no delay.

#### Scenario: Door opened while away
- **WHEN** the house is armed and the server starts an entry delay
- **THEN** within a second the red frame SHALL pulse on every kiosk device and the "Weg" button SHALL
  pulse on the overview, and the info bar SHALL look as before

#### Scenario: Info bar stays readable
- **WHEN** the entry delay runs at 1024 x 600 px, 390 x 844 px or 1920 x 1080 px
- **THEN** the frame SHALL NOT cover any part of the info bar's text, the clock included

#### Scenario: Coming home
- **WHEN** the entry delay runs, no PIN is required and "daheim" is tapped
- **THEN** pulsing and frame SHALL end, and no alarm SHALL be shown

#### Scenario: Coming home with a PIN
- **WHEN** the entry delay runs, a PIN is required and the right one is entered
- **THEN** pulsing and frame SHALL end, and no alarm SHALL be shown

#### Scenario: Entry delay during a vacation
- **WHEN** only "Urlaub" is on and an entry delay starts
- **THEN** the frame and the tile "Urlaub" SHALL pulse

#### Scenario: Delay is over
- **WHEN** the entry delay ends without the house being disarmed and the server reports an entry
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
