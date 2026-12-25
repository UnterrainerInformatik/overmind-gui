## ADDED Requirements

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
