# kiosk-vacuum-page Specification

## Purpose
Shows the state of the robot vacuums on the kiosk and starts, pauses and ends their jobs without the vendors' apps.

## Requirements

### Requirement: Vacuum page

The kiosk SHALL have a page "Saugroboter" at `/app/kioskvacuum` with one tab per enabled robot vacuum, named by its
floor, the ground floor first and chosen when the page opens. Every tab, chosen or not, SHALL show the state of its
vacuum: "In der Station", "Unterwegs", "Pausiert", "Steht" or "Nicht erreichbar", told by symbol and text and not by
colour alone. The chosen tab SHALL be marked by more than colour. The page SHALL follow live changes. At 1024 x 600 px
and at 390 x 844 px the whole page SHALL be visible without scrolling, and every button SHALL be at least 44 px high.

#### Scenario: One out, one in
- **WHEN** the upper floor's vacuum cleans and the other charges
- **THEN** the tabs read "Erdgeschoß – In der Station" and "1. Stock – Unterwegs", and the ground floor's is chosen

#### Scenario: Other floor
- **WHEN** the user taps the tab "1. Stock"
- **THEN** the controls of the upper floor's vacuum are shown and both tabs still show their states

#### Scenario: Connection lost
- **WHEN** a vacuum's `activity` is missing
- **THEN** its tab reads "Nicht erreichbar" and its controls are disabled, in the offline grey and not in red

### Requirement: Switch of a vacuum

The chosen tab SHALL show a switch tile named by the floor, "Erdgeschoß saugen" or "1. Stock saugen", that looks like
the switch tiles of the overview. It SHALL be off while the vacuum is in its station and on while it is on its way,
paused or standing outside its station. A tap while off SHALL start a full clean of that floor. A tap while on SHALL
end the job and send the vacuum to its station. Each tap SHALL act on that vacuum only.

#### Scenario: Ground floor
- **WHEN** both vacuums are in their stations and the user taps "Erdgeschoß saugen"
- **THEN** only the ground floor's vacuum starts, for its whole floor, and the switch turns on when its state follows

#### Scenario: Back to the station
- **WHEN** the upper floor's vacuum cleans and the user taps "1. Stock saugen"
- **THEN** that vacuum ends its job and returns to its station, and the other goes on

#### Scenario: Stands in a room
- **WHEN** a vacuum stands outside its station
- **THEN** its switch is on and the state reads "Steht"

### Requirement: Entrance area and pause

The tab of a vacuum with an entrance area in its configuration SHALL also offer "Eingangsbereich", which cleans only that; it SHALL be
disabled unless the vacuum is in its station. Every tab SHALL offer "Pause" while its vacuum is on its way and "Weiter"
in its place while it is paused or stands outside its station; the button SHALL be disabled in the station. A button
that cannot be used SHALL stay in its place. The controls of a vacuum that takes no commands SHALL be disabled.

#### Scenario: Entrance
- **WHEN** the ground floor's vacuum is in its station and the user taps "Eingangsbereich"
- **THEN** only that vacuum starts, for the entrance area

#### Scenario: Already out
- **WHEN** the ground floor's vacuum is on its way
- **THEN** "Eingangsbereich" is disabled and "Pause" can be used

#### Scenario: Pause one
- **WHEN** both vacuums clean and the user taps "Pause" on the upper floor's tab
- **THEN** only that vacuum pauses, its tab reads "Pausiert" and offers "Weiter"

### Requirement: Feedback on a command

After a tap the control SHALL show that the command was sent and is waited for, and the controls of that vacuum SHALL
ignore further taps until the state has followed. When it has not after 30 seconds, or the server refuses, a message
SHALL name the vacuum.

A vacuum that prepares in its station before it leaves (the ground floor's) SHALL get 4 minutes for a start, of its
floor or of the entrance area. In this time a tap on its switch SHALL cancel the start; its other buttons SHALL ignore
taps.

The way back to the station SHALL get 4 minutes for every vacuum: the command is waited for until the vacuum is in its
station.

#### Scenario: Waiting
- **WHEN** the user has tapped "1. Stock saugen" and the vacuum still reports its station
- **THEN** the switch reads "gesendet, warte auf den Roboter" and takes no tap

#### Scenario: No reaction
- **WHEN** the upper floor's vacuum is still in its station 30 seconds after its start
- **THEN** a message says that it did not react, and the switch can be used again

#### Scenario: Slow start
- **WHEN** the ground floor's vacuum is still in its station 2 minutes after its start
- **THEN** the switch still reads "gesendet, warte auf den Roboter" and no message is shown

#### Scenario: Start cancelled
- **WHEN** the user taps the switch of the ground floor again while its start is waited for
- **THEN** the vacuum is sent to its station, and the switch is off and can be used again

#### Scenario: On its way home
- **WHEN** the user has switched a cleaning vacuum off and it is still on its way one minute later
- **THEN** its switch is on, reads "gesendet, warte auf den Roboter" and no message is shown

#### Scenario: Slow start without reaction
- **WHEN** the ground floor's vacuum is still in its station 4 minutes after its start
- **THEN** a message says that it did not react
