## ADDED Requirements

### Requirement: Program switch

Each tab SHALL show a switch "Programm" for its vacuum while the server reports whether the program is on. It SHALL
show the server's value by position, by the word "ein" or "aus" and by a symbol, not by colour alone. One tap SHALL
switch the program off or on for that vacuum only. After the tap the switch SHALL show that the change was sent and
SHALL ignore taps until the server answered; then it SHALL show what the server stored. When the server refuses, a
message SHALL name the floor and the reason, and the switch SHALL show the stored value. Switching SHALL NOT send any
command to the vacuum. The switch SHALL stay usable while the vacuum is not reachable. While the server reports no
value (the program has no times) the switch SHALL NOT be shown. With the program's part the whole page SHALL still be
visible without scrolling at 1024 x 600 px and at 390 x 844 px.

#### Scenario: Switch off
- **WHEN** the ground floor's program is on and the user taps "Programm"
- **THEN** only that program is switched off, the switch reads "aus" and the vacuum is sent nothing

#### Scenario: Off while cleaning
- **WHEN** the vacuum is on its way and the user switches its program off
- **THEN** the vacuum's state and its controls stay as they are

#### Scenario: Refused
- **WHEN** the server refuses the change
- **THEN** a message names the floor and the reason, and the switch shows the stored value again

#### Scenario: No times
- **WHEN** the upper floor's vacuum has no times
- **THEN** its tab shows no switch "Programm"

#### Scenario: Second kiosk
- **WHEN** the program is switched off on another kiosk
- **THEN** this page shows "aus" without being reloaded

#### Scenario: Unreachable vacuum
- **WHEN** a vacuum is not reachable
- **THEN** its controls are disabled and its switch "Programm" can still be used

### Requirement: Next start and vacation

Under the switch the tab SHALL show when the program starts the vacuum next: the day ("heute", "morgen" or the
weekday), the clock time and the time left. While the program is off it SHALL say that the vacuum does not start by
itself. While the server reports the program as suspended because of vacation, and the program is on, the tab SHALL
say in place of the next start that the program pauses because of vacation, by symbol and text; the switch SHALL keep
showing the server's value and SHALL stay usable, and the times SHALL stay editable. The line SHALL follow a change
of vacation within one minute.

#### Scenario: Tomorrow morning
- **WHEN** it is Sunday 18:40 and the next start is Monday 09:00
- **THEN** the tab reads "morgen 09:00" and "in 14 Std 20 Min"

#### Scenario: Program off
- **WHEN** the program is off
- **THEN** the tab reads "Programm aus" and shows no next start

#### Scenario: Vacation
- **WHEN** vacation is on and the program is on
- **THEN** the tab reads "Urlaub: Programm pausiert" with a symbol, shows no next start, and the switch reads "ein"

#### Scenario: Vacation ends
- **WHEN** vacation is switched off on the overview
- **THEN** within one minute the tab shows the next start again

#### Scenario: Off during vacation
- **WHEN** vacation is on and the program is off
- **THEN** the tab reads "Programm aus"

### Requirement: Times of the program

The tab SHALL list the program's times with their days, ordered by clock time, and SHALL offer "Zeiten ändern", which
opens the list of times over the page. There a time SHALL be added, changed after a tap on it, and deleted after a
confirmation. A time SHALL be set with hour and minute and at least one weekday, without a keyboard, with every
control at least 44 px high; without a chosen day it SHALL NOT be saved and the editor SHALL say why. A new time SHALL
start with 09:00, Monday to Friday. Every saved or deleted time SHALL be written at once, and the list SHALL then
show what the server stored. At 14 times no further one SHALL be offered and the list SHALL say that 14 is the limit.
A vacuum without times SHALL offer "Zeit hinzufügen" in place of "Zeiten ändern", and saving its first time SHALL
switch its program on. When the server refuses, the reason SHALL be shown and the editor SHALL keep its values. The
editor SHALL be usable while vacation is on and while the vacuum is not reachable.

#### Scenario: Read on the page
- **WHEN** the program has 09:00 on Monday to Friday and 10:00 on Saturday and Sunday
- **THEN** the tab lists "09:00 Mo bis Fr" and "10:00 Sa, So"

#### Scenario: Many times
- **WHEN** the program has 14 times
- **THEN** the tab lists three of them and "+ 11 weitere", and the page does not scroll

#### Scenario: Change a time
- **WHEN** the user opens 09:00, sets 08:30 and taps "Speichern"
- **THEN** the list shows 08:30 with the same days, and the other times are unchanged

#### Scenario: No day
- **WHEN** no weekday is chosen
- **THEN** "Speichern" cannot be used and the editor reads "Mindestens einen Tag wählen."

#### Scenario: Back without saving
- **WHEN** the user changes the hour and taps the back arrow
- **THEN** the list shows the stored time and nothing was written

#### Scenario: Delete
- **WHEN** the user taps delete at 10:00 and confirms
- **THEN** the time is gone and the others are unchanged

#### Scenario: First time
- **WHEN** the upper floor's vacuum has no times and the user saves 09:00 on Monday to Friday
- **THEN** its tab shows the switch "Programm" as "ein" and the next start

#### Scenario: Last time deleted
- **WHEN** the only time is deleted
- **THEN** the tab shows no switch and offers "Zeit hinzufügen"

#### Scenario: Limit
- **WHEN** the program has 14 times
- **THEN** "Zeit hinzufügen" cannot be used and the list reads "Höchstens 14 Zeiten"

#### Scenario: Refused
- **WHEN** the server refuses a saved time
- **THEN** the reason is shown, the editor stays open with its values, and the list shows the stored times
