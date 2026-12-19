## ADDED Requirements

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
