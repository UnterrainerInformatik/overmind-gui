## MODIFIED Requirements

### Requirement: Page header with back button and title

Every kiosk page except the overview SHALL show a page header directly below the info bar, over
the full width, fixed while the page scrolls. It SHALL be 48 px high; on the plan page it SHALL be 88 px high from a content
width of 600 px on (see `kiosk-plan-tools`). It SHALL hold, from the left, a back
button and the page's title as the page's main heading. On the plan page the header SHALL hold the
minimap and the tool bar in place of the visible title (see `kiosk-plan-tools`); the active
tool's name SHALL still be the page's main heading for assistive technology. The back button SHALL be at least 48 px
wide and 44 px high, show an arrow and have the accessible name "zurück". It SHALL open the page
one level up: the Personen page from events and archive; the overview from
every other page. The header's place SHALL be reserved: page content SHALL start below it, and no
page SHALL show a back control of its own in or over its content. The header's height SHALL NOT
change with a message in the info bar. The overview SHALL have no page header. A popup
(capability `kiosk-popups`) has no page header of its own and SHALL NOT change the header of the
page below it.

#### Scenario: Header on a floor plan page
- **WHEN** the plan page is open with the tool Licht at 1024 × 600 px
- **THEN** the header shows the back button, the minimap and the tools below the info bar, and the main heading is "Licht"
- **AND** the plan starts below the header and no "zurück" tile is shown

#### Scenario: Header on another page
- **WHEN** the Personen page is open
- **THEN** the header shows the back button and "Personen" and is 48 px high

#### Scenario: Higher header on the plan page
- **WHEN** the user goes from the plan page to the Personen page and back at 1024 × 600 px
- **THEN** the header is 88 px high on the plan page and 48 px high on the Personen page, and on both the content starts directly below it

#### Scenario: Back from a sub page
- **WHEN** the user taps the back button on the archive page
- **THEN** the Personen page opens

#### Scenario: Back to the overview
- **WHEN** the user taps the back button on the Personen page
- **THEN** the overview opens

#### Scenario: Nothing covered
- **WHEN** the events page or the archive page is scrolled to its end
- **THEN** its last row is fully visible and not covered by any back control

#### Scenario: Long page scrolled
- **WHEN** the events page is scrolled down
- **THEN** the header stays in place with the back button reachable

#### Scenario: Alarm arrives
- **WHEN** an alarm message appears in the info bar
- **THEN** the header and the page content do not move

#### Scenario: Pages still fit the tablet
- **WHEN** the plan page is open with any tool at 1024 × 600 px
- **THEN** the whole plan and its status row are visible between header and audio bar without scrolling

#### Scenario: Popup over a page
- **WHEN** the camera management popup is opened over the Personen page and closed again
- **THEN** the header shows the back button and "Personen" as before
