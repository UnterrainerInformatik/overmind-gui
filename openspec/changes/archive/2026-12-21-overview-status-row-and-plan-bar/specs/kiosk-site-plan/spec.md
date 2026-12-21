## MODIFIED Requirements

### Requirement: Minimap in the page header

While a region is shown, the page header of the plan page SHALL show, directly after the back button, a minimap of the site with the current region marked. From a content width of 600 px on the minimap SHALL be 108 x 88 px and fill the header's height; below 600 px it SHALL be 60 x 48 px. Its tappable regions SHALL scale with it and SHALL together cover the same parts of the site at either size. The region's name SHALL be the minimap's accessible description and SHALL stand at the right end of the status row of the device tools. The minimap SHALL use its own picture of the site map without lettering and with bold lines. A tap on another region of the minimap SHALL open that region; a tap on a floor SHALL open the house; a tap on the current region SHALL open the site overview. The minimap SHALL have an accessible name. The header's back button SHALL stay as it is. In the site overview the header SHALL show no minimap and SHALL keep the height it has while a region is shown.

#### Scenario: Direct change
- **WHEN** the region Haus is shown and the user taps the pool garden on the minimap
- **THEN** the region Pool-Garten opens

#### Scenario: Back to the overview
- **WHEN** the region Garten oben is shown and the user taps the upper garden on the minimap
- **THEN** the site overview opens

#### Scenario: Current region marked
- **WHEN** the region Garten unten is shown
- **THEN** the lower garden is marked on the minimap and the status row says "Garten unten"

#### Scenario: Minimap on the tablet
- **WHEN** the region Haus is shown at 1024 x 600 px
- **THEN** the minimap is 108 x 88 px, the tappable area of Pool-Garten is at least 60 x 39 px and those of Garten oben and Garten unten at least 46 x 30 px

#### Scenario: Minimap on the phone
- **WHEN** a region is shown at 390 x 844 px
- **THEN** the minimap is 60 x 48 px

#### Scenario: No jump between views
- **WHEN** the user opens the site overview from the region Garten oben at 1024 x 600 px
- **THEN** the header keeps its height and the tools keep their places, apart from the minimap's width

#### Scenario: Header unchanged otherwise
- **WHEN** the plan page is shown at 1024 x 600 px
- **THEN** the header's back button opens the start page as before
