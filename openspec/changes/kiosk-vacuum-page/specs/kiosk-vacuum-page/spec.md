## Purpose
Shows the state of the robot vacuums on the kiosk and starts, pauses and ends their jobs without the vendors' apps.

## ADDED Requirements

### Requirement: Vacuum page

The kiosk SHALL have a page "Saugroboter" at `/app/kioskvacuum` with one card per enabled robot vacuum, the ground floor
first. A card SHALL show the name and the state: "In der Station", "Unterwegs", "Pausiert", "Steht" or
"Nicht erreichbar", told by symbol and text and not by colour alone. It SHALL follow live changes. At 1024 x 600 px the
whole page SHALL be visible without scrolling, and every button SHALL be at least 44 px high.

#### Scenario: One out, one in
- **WHEN** the upper floor's vacuum cleans and the other charges
- **THEN** the cards read "Unterwegs" and "In der Station"

#### Scenario: Connection lost
- **WHEN** a vacuum's `activity` is missing
- **THEN** its card reads "Nicht erreichbar" and its buttons are disabled

### Requirement: Start buttons

Each card SHALL offer a button that starts a full clean of its floor: "Erdgeschoß saugen" and "1. Stock saugen". The card
of a vacuum with an entrance area SHALL also offer "Eingangsbereich", which cleans only that. Start buttons SHALL be
disabled unless the vacuum is in its station.

#### Scenario: Ground floor
- **WHEN** both vacuums are in their stations and the user taps "Erdgeschoß saugen"
- **THEN** only the ground floor's vacuum starts, for its whole floor

#### Scenario: Already out
- **WHEN** the ground floor's vacuum is on its way
- **THEN** "Erdgeschoß saugen" and "Eingangsbereich" are disabled and "1. Stock saugen" can be used

#### Scenario: Entrance
- **WHEN** the user taps "Eingangsbereich"
- **THEN** only the ground floor's vacuum starts, for the entrance area

### Requirement: Each vacuum on its own

A card SHALL offer "Pause" while its vacuum is on its way, "Weiter" while it is paused or stands outside its station, and
"Abbrechen und laden" in both cases. Each SHALL act on that vacuum only.

#### Scenario: Pause one
- **WHEN** both vacuums clean and the user taps "Pause" on the upper floor's card
- **THEN** only that vacuum pauses and its card offers "Weiter"

#### Scenario: Cancel
- **WHEN** the user taps "Abbrechen und laden"
- **THEN** that vacuum ends its job and returns to its station

### Requirement: Feedback on a command

After a tap the button SHALL show that the command is under way and ignore further taps until the state has followed. When
it has not after 30 seconds, or the server refuses, a message SHALL name the vacuum.

#### Scenario: No reaction
- **WHEN** a vacuum is still in its station 30 seconds after its start
- **THEN** a message says that it did not react, and the button can be used again
