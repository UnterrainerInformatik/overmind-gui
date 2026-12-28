## ADDED Requirements

### Requirement: Choose an alarm that rings once

The alarm editor SHALL offer a button "Nur einmal" with the weekdays. It SHALL be shown as chosen exactly while no
weekday is chosen, also when the last day was deselected by hand or the opened alarm has no days, and not by colour
alone. A tap on it while days are chosen SHALL deselect all of them. A tap on it while it is chosen SHALL bring back the
days that were chosen last since the editor was opened, and SHALL change nothing when there were none. While it is
chosen, the editor SHALL say "Läutet einmal und schaltet sich dann aus" in the line of the label "Tage"; no other
control SHALL move when this note appears or goes. At 1024 x 600 px the editor SHALL NOT scroll, with or without the
note, also in a room with a colour lamp and with a chosen song.

The button SHALL be at least 44 px high. From 600 px width on it SHALL stand right of the seven days in the same row
where the row has room for both, as at 1024 px and wider, and below them otherwise; below 600 px it SHALL stand on its
own line below them. It SHALL NOT stick out of the editor. The editor of the vacuum program SHALL NOT offer it.

#### Scenario: New alarm for tomorrow only
- **WHEN** the user opens a new alarm, which has Monday to Friday chosen, taps "Nur einmal" and saves
- **THEN** no day is chosen, "Nur einmal" is shown as chosen, and the alarm is saved without days

#### Scenario: Choose a day again
- **WHEN** "Nur einmal" is chosen and the user taps Saturday
- **THEN** only Saturday is chosen, "Nur einmal" is not, and the note is gone

#### Scenario: Tapped by mistake
- **WHEN** Monday to Friday are chosen and the user taps "Nur einmal" twice
- **THEN** Monday to Friday are chosen again

#### Scenario: Last day deselected by hand
- **WHEN** only Monday is chosen and the user taps Monday
- **THEN** "Nur einmal" is shown as chosen, and a tap on it chooses Monday again

#### Scenario: Alarm that already rings once
- **WHEN** the user opens an alarm without days and taps "Nur einmal"
- **THEN** it stays chosen and no day is chosen

#### Scenario: Days of another alarm
- **WHEN** the user closes the editor of an alarm with Monday to Friday, opens one without days and taps "Nur einmal"
- **THEN** no day is chosen

#### Scenario: Tightest editor on the tablet
- **WHEN** the bedroom's alarm with a chosen song is open at 1024 x 600 px and the user taps "Nur einmal"
- **THEN** the note appears beside "Tage", nothing moves and nothing has to be scrolled

#### Scenario: Vacuum program
- **WHEN** the user opens a time of the vacuum program
- **THEN** the weekdays are offered without "Nur einmal"
