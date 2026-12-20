# plan-site-coordinates Specification

## Purpose
Defines where an element of the plan lies: on the house plan or on the site map, how its one stored position is converted to the site map and to every sub-map, and which region and floor it belongs to. Every plan page relies on it, so that no element is ever placed twice.

## Requirements

### Requirement: Two sheets

The plan SHALL know two sheets. The house plan is the image of the three floors side by side, 1276 x 464 image pixels. The site map is the image of both plots, 1276 x 1037 image pixels, with the ground floor at its place and the basement and the first floor as insets at the bottom right. Every element (icon, value card, area, presence coverage) SHALL have exactly one stored position, in image pixels of exactly one sheet.

#### Scenario: House element
- **WHEN** an appliance has `iconPos` "910,288"
- **THEN** the point is 910,288 on the house plan

#### Scenario: Garden element
- **WHEN** an appliance has `iconPos` "G,975,80,C"
- **THEN** the point is 975,80 on the site map

### Requirement: Sheet mark in a plan position

A plan position (`iconPos`, `iconPos1`) SHALL be read as a site map position when its first comma-separated part is `G`; upper and lower case and spaces around the part SHALL be accepted. A position without this part SHALL be a house plan position. An appliance's area `imgMapCoords` SHALL be on the sheet of its `iconPos`. Its area `imgMapCoords1` SHALL be on the sheet of its `iconPos1` when that is set, otherwise on the sheet of its `iconPos`. An appliance without `iconPos` SHALL have its areas on the house plan. An area a page defines itself SHALL be on the house plan unless the page says otherwise. A position that cannot be read SHALL NOT cause an error; its element is not drawn.

#### Scenario: Every existing position stays valid
- **WHEN** the plan pages are shown with the positions stored before this capability existed
- **THEN** every element of the region Haus is at the same place of the house plan as before

#### Scenario: Area follows the position
- **WHEN** an appliance has `iconPos` "G,690,300" and `imgMapCoords` "600,165,780,165,780,420,600,420"
- **THEN** the area is a polygon of the site map

#### Scenario: Second area without a second position
- **WHEN** an appliance has `iconPos` "617,185", no `iconPos1` and an `imgMapCoords1`
- **THEN** the second area is a polygon of the house plan

#### Scenario: Lower case and spaces
- **WHEN** an appliance has `iconPos` " g , 975, 80"
- **THEN** the point is 975,80 on the site map

#### Scenario: Marked position fits the stored field
- **WHEN** a position is written as "G,1275.5,1036.5,BR"
- **THEN** it has 18 characters and fits the server's limit of 20

### Requirement: Floors as rectangle pairs

For each floor the plan SHALL hold one pair of rectangles (x, y, width, height) of the house's outer edge, the first on the house plan and the second on the site map: basement 0,41,426,375 and 600.6,647.7,300.0,263.6; ground floor 458,1,392,345 and 71.7,401.4,234.8,201.4; first floor 852,45,424,375 and 945.1,647.7,304.6,268.4. A house plan point SHALL belong to the floor whose house plan rectangle contains it, otherwise to the floor whose rectangle is nearest horizontally. These values SHALL be data in one place, not spread over components.

#### Scenario: Point inside a floor
- **WHEN** the house plan point is 600,200
- **THEN** its floor is the ground floor

#### Scenario: Point between two floors
- **WHEN** the house plan point is 440,200
- **THEN** its floor is the basement, whose rectangle ends 14 px to the left, not the ground floor, which starts 18 px to the right

### Requirement: House plan to site map

A house plan point SHALL be converted to the site map through its floor's rectangle pair: the offset from the first rectangle's corner, scaled by the ratio of the widths in x and of the heights in y, added to the second rectangle's corner. An area SHALL be converted point by point.

#### Scenario: Corner maps to corner
- **WHEN** the house plan point is 458,1
- **THEN** the site map point is 71.7,401.4

#### Scenario: Opposite corner
- **WHEN** the house plan point is 1276,420
- **THEN** the site map point is 1249.7,916.1

#### Scenario: Middle of the basement
- **WHEN** the house plan point is 213,228.5
- **THEN** the site map point is 750.6,779.5

### Requirement: Regions as data

The plan SHALL hold the regions as data in one place: Haus (the whole house plan), and three rectangles of the site map (x, y, width, height): Garten oben 0,260,551,360; Garten unten 0,600,551,437; Pool-Garten 551,0,725,475. An element of the house plan SHALL belong to the region Haus. An element of the site map SHALL belong to the first of Garten oben, Garten unten, Pool-Garten whose rectangle contains its point, and to no region when none does. An area SHALL belong to the region of its icon position, or of the middle of its bounding box when it has none.

#### Scenario: Overlap goes to the first region
- **WHEN** a site map element lies at 300,610, inside Garten oben and Garten unten
- **THEN** it belongs to Garten oben

#### Scenario: House element
- **WHEN** an element lies at 600,200 on the house plan
- **THEN** it belongs to Haus, although its site map point lies inside the rectangle of Garten oben

#### Scenario: Outside every region
- **WHEN** a site map element lies at 700,700
- **THEN** it belongs to no region and is shown only in the site overview

### Requirement: Position on a sub-map

A sub-map SHALL be a rectangle of one sheet shown at some scale. The screen place of a point on it SHALL be the point minus the rectangle's corner, times the scale; it SHALL never be stored. A point of the other sheet SHALL first be converted to the sub-map's sheet. The anchor of a position SHALL apply after this conversion, to the drawn element.

#### Scenario: Garden cut-out
- **WHEN** the sub-map is Pool-Garten (551,0,725,475) shown 696 px wide and the element lies at 975,80 on the site map
- **THEN** it is drawn at 407,76.8 px from the sub-map's top left corner

#### Scenario: House element on the site overview
- **WHEN** the site map is shown 536 px wide and the element lies at 458,1 on the house plan
- **THEN** it is drawn at 30.1,168.6 px from the map's top left corner

#### Scenario: Whole house plan
- **WHEN** the sub-map is the whole house plan shown 1024 px wide and the element lies at 910,288
- **THEN** it is drawn at 730.3,231.1 px, as before this capability existed
