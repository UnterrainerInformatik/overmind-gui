## MODIFIED Requirements

### Requirement: Status row under the map

Under the map every tool SHALL show one status row, in every view, that sums up the elements of the view shown and is the legend of the tool's colours: each colour the tool uses to fill or mark an element on the map SHALL appear in the row as a dot with its meaning in words and the number of elements in that state. For Licht and Steckdosen these SHALL be on, off and not reachable; a state without elements SHALL be left out, except on and off. The row SHALL follow live state changes, SHALL be one line, and SHALL NOT change its height. For the tool Audio the row holds the stream chips (see `kiosk-audio-plan-popup`).

#### Scenario: Lights
- **WHEN** the tool Licht shows the region Haus with five lights on, 19 off and two not reachable
- **THEN** the row shows a dot in the colour for on with "an: 5", a dot in the colour for off with "aus: 19" and a dot in the offline colour (the colour of the map's not-reachable marker, see `readable-display`) with "nicht erreichbar: 2"

#### Scenario: Live
- **WHEN** a light of the region shown is switched on elsewhere
- **THEN** the count for on rises by one without a reload

#### Scenario: Windows
- **WHEN** the tool Fenster / Klima shows the region Haus with one window open
- **THEN** the row shows a dot in the colour of an open window with the number of open windows
