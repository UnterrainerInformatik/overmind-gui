## ADDED Requirements

### Requirement: "Alle" and "Urlaub" follow the alarm state

The state "Weg" of the tile "Alle" SHALL be marked while the server reports the mode "Weg", and the tile "Urlaub" SHALL be
on while the server reports the mode "Urlaub"; both MAY be on. While only "Urlaub" is on, the tile "Alle" SHALL mark no
state unless "schlafen" is on, and SHALL say "im Urlaub" in its head line. While no PIN is required, "daheim" SHALL end every mode that is on. What the tiles do while
a PIN is required is defined in `kiosk-alarm-pin`.

#### Scenario: Vacation only
- **WHEN** "Urlaub" is on and "Weg" is off
- **THEN** the tile "Urlaub" SHALL be on, "daheim" SHALL NOT be marked and "Alle" SHALL say "im Urlaub"

#### Scenario: Home from both
- **WHEN** both modes are on, no PIN is required and "daheim" is tapped
- **THEN** both modes SHALL end and "daheim" SHALL be marked

#### Scenario: Switched at the entrance
- **WHEN** "Weg" is set with the switch at the entrance
- **THEN** the overview SHALL mark "Weg" within 2 seconds

### Requirement: Tile for a paused vacation

While the server reports the vacation as paused, the overview SHALL show the pause ("Pause seit …" with the sign of
the tile "Urlaub", "Urlaub pausiert" as its accessible name) in the place and size of the tile "Urlaub", with the local time since when, and with its weekday when that was not today. The tile itself SHALL offer two buttons: "Fortsetzen", which switches the
vacation on again, and "Beenden", which ends the pause; neither SHALL ask for a PIN or a confirmation. Each button SHALL
be at least 44 px high, and neither its label nor the time SHALL be cut off. No other tile SHALL move when it appears or goes. "Weg" SHALL stay usable and SHALL
leave the pause as it is.

#### Scenario: Neighbour in the house
- **WHEN** the PIN was entered during a vacation at 14:05
- **THEN** the overview SHALL show "Pause seit 14:05" on every device, and the vacuum page SHALL still read
  "Urlaub: Programm pausiert"

#### Scenario: Continue
- **WHEN** "Fortsetzen" is chosen
- **THEN** the tile "Urlaub" SHALL be back and on, and the countdown to armed SHALL start

#### Scenario: End
- **WHEN** "Beenden" is chosen
- **THEN** the tile "Urlaub" SHALL be back and off

#### Scenario: Another device was faster
- **WHEN** "Fortsetzen" is chosen after the pause was ended on another device
- **THEN** the overview SHALL show the current state without an error message

#### Scenario: Request fails
- **WHEN** the server does not answer
- **THEN** the info bar SHALL say for a few seconds that it did not work, and both buttons SHALL be usable again
