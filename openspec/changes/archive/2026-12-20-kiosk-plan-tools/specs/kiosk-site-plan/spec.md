## MODIFIED Requirements

### Requirement: Regions on every plan page

The plan page (capability `kiosk-plan-tools`) SHALL show one view at a time, whatever its tool: the site overview or one of the regions Haus, Garten oben, Garten unten, Pool-Garten. Every tool SHALL offer the same regions and move between them in the same way, and a change of tool SHALL keep the view. The region Haus SHALL show the three floors side by side with every element at the same place and with the same behaviour as before this capability existed. At 1024 x 600 px every view SHALL fit between the page header and the audio bar without scrolling, together with the status row.

#### Scenario: House as before
- **WHEN** the tool Licht is opened on a device that has not used the plan before, at 1024 x 600 px
- **THEN** the region Haus is shown with all three floors and every light where it was before
- **AND** a tap on a light switches it as before

#### Scenario: Same regions on every page
- **WHEN** the user chooses the tools Steckdosen, Fenster / Klima, Melder, Präsenz and Audio
- **THEN** each offers the site overview and the same four regions

#### Scenario: View kept
- **WHEN** the tool Licht shows the region Pool-Garten and the user chooses the tool Fenster / Klima
- **THEN** the region Pool-Garten is still shown

#### Scenario: Garden region fits the tablet
- **WHEN** the region Pool-Garten is shown at 1024 x 600 px
- **THEN** the whole cut-out, the device list and the status row are visible without scrolling

### Requirement: Minimap in the page header

While a region is shown, the page header of the plan page SHALL show, directly after the back button, a minimap of the site, 60 x 48 px, with the current region marked. The region's name SHALL be the minimap's accessible description and SHALL stand at the right end of the status row of the device tools. The minimap SHALL use its own picture of the site map without lettering and with bold lines. A tap on another region of the minimap SHALL open that region; a tap on a floor SHALL open the house; a tap on the current region SHALL open the site overview. The minimap SHALL have an accessible name. The header's back button and height SHALL stay as they are. In the site overview the header SHALL show no minimap.

#### Scenario: Direct change
- **WHEN** the region Haus is shown and the user taps the pool garden on the minimap
- **THEN** the region Pool-Garten opens

#### Scenario: Back to the overview
- **WHEN** the region Garten oben is shown and the user taps the upper garden on the minimap
- **THEN** the site overview opens

#### Scenario: Current region marked
- **WHEN** the region Garten unten is shown
- **THEN** the lower garden is marked on the minimap and the status row says "Garten unten"

#### Scenario: Header unchanged otherwise
- **WHEN** the plan page is shown at 1024 x 600 px
- **THEN** the header is 48 px high and its back button opens the start page as before

### Requirement: Region off

With the tool Licht active, while a garden region or a single floor is shown, the page header SHALL offer the action "<region> aus (n)", n being the number of lights of the region that are on. A tap SHALL switch off all lights of the region that are on and no other. With no light on the action SHALL NOT be offered. It SHALL NOT be offered in the region Haus with all three floors, in the site overview, or with any other tool.

#### Scenario: Switch a region off
- **WHEN** the region Pool-Garten is shown with the lights "Pergola" and "Hütte" on
- **THEN** the header offers "Pool-Garten aus (2)"
- **AND** a tap switches off exactly these two lights

#### Scenario: Nothing on
- **WHEN** no light of the shown garden region is on
- **THEN** the action is not offered

#### Scenario: Not for the whole house
- **WHEN** the region Haus is shown at 1024 x 600 px
- **THEN** no "aus" action is offered

### Requirement: Last region is remembered

The plan SHALL remember the last shown view per device, for all tools together, and open the plan page in it. Without a remembered view, or when it cannot be used, the region Haus SHALL open.

#### Scenario: Come back
- **WHEN** the user shows the region Pool-Garten with the tool Licht, goes to the start page and opens the plan with the tool Fenster / Klima
- **THEN** the region Pool-Garten is shown

#### Scenario: Reload
- **WHEN** the browser is reloaded while the region Garten oben is shown
- **THEN** the region Garten oben is shown again

#### Scenario: First use
- **WHEN** nothing is remembered
- **THEN** the region Haus is shown
