## ADDED Requirements

### Requirement: Layout on narrow screens

Below a width of 600 px the Personen page SHALL show its links (Personen, Ereignisse, Archiv) as
one row above the video, each link with its icon and name and at least 48 px high. The camera
selector, when shown, SHALL be below that row over the content width. The video SHALL take the
content width. An error or empty-state card SHALL stay inside the content width. The page SHALL NOT
scroll sideways. From 600 px on, the links SHALL stay in a column left of the video as today.

#### Scenario: Phone
- **WHEN** the Personen page is opened at 390 x 844 px with one camera
- **THEN** the three links are side by side in one row, and the video below them is as wide as the content area

#### Scenario: Error card on the phone
- **WHEN** the camera configuration cannot be loaded at 390 x 844 px
- **THEN** the error card is fully visible below the row of links and the page has no horizontal scroll

#### Scenario: Tablet unchanged
- **WHEN** the Personen page is shown at 1024 x 600 px
- **THEN** the links are in a column left of the video
