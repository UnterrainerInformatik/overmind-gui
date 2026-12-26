## MODIFIED Requirements

### Requirement: Page title per page

Every kiosk page SHALL have a title in the app's language that tells it apart from the others:
the plan page the name of its active tool ("Licht", "Steckdosen", "Fenster / Klima", "Melder",
"Präsenz", "Audio"), the other pages "Saugroboter", "Wecker", "Kamera", "Audio", "Personen", "Events", "Archiv" and, for the overview,
"Übersicht". The popups SHALL have the titles "Kameras", "Migrationen", "Personen verwalten" and
"System". On every page of the app, kiosk or classic, the document title SHALL be the page's
title followed by " – Overmind", and SHALL follow a change of page and of language; an open popup
SHALL NOT change it.

#### Scenario: Title of a floor plan page
- **WHEN** the plan page is open with the tool Präsenz
- **THEN** the main heading is "Präsenz" and the document title is "Präsenz – Overmind"

#### Scenario: Change of tool
- **WHEN** the user changes from the tool Licht to the tool Melder
- **THEN** the document title changes to "Melder – Overmind"

#### Scenario: Change of page
- **WHEN** the user goes from the plan page to the overview
- **THEN** the document title changes to "Übersicht – Overmind"

#### Scenario: Classic page
- **WHEN** the classic page "Geräte" is open
- **THEN** the document title is "Geräte – Overmind"

#### Scenario: Popup open
- **WHEN** the camera management popup is open over the overview
- **THEN** the popup's heading is "Kameras" and the document title is "Übersicht – Overmind"
