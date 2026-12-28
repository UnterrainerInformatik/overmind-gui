## ADDED Requirements

### Requirement: Preview keeps the editor open

A tap on the preview button SHALL start the preview and SHALL leave the editor open with every value as it was,
saved or not. While the server reports a preview or an alarm as running in the editor's room, the preview button
SHALL be greyed out and SHALL NOT start anything; while it is a preview, the button SHALL read "Vorschau läuft".
When the server no longer reports it, the button SHALL be offered again without a tap. When the server refuses the
preview, the page SHALL say so and the editor SHALL stay open.

#### Scenario: Editor stays
- **WHEN** the user has changed the time to 06:10 without saving and taps "Vorschau im Schlafzimmer"
- **THEN** the preview starts, the editor is still open and shows 06:10

#### Scenario: Greyed while it runs
- **WHEN** the preview runs in the bedroom and the editor of a bedroom alarm is open
- **THEN** the button reads "Vorschau läuft", is greyed out and a tap on it sends nothing

#### Scenario: Offered again
- **WHEN** the server reports that the preview has ended
- **THEN** the button reads "Vorschau im Schlafzimmer" again and can be tapped

#### Scenario: Started elsewhere
- **WHEN** another panel starts a preview in the bedroom while this editor is open for a bedroom alarm
- **THEN** the button is greyed out here too

#### Scenario: Alarm runs
- **WHEN** an alarm runs in the bedroom and the editor of another bedroom alarm is opened
- **THEN** the preview button is greyed out and keeps its text

#### Scenario: Refused
- **WHEN** the server refuses the preview
- **THEN** a message says so, the editor stays open and the button can be tapped again
