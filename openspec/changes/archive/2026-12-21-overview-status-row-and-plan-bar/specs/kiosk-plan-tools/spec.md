## MODIFIED Requirements

### Requirement: Tool bar in the page header

The page header of the plan page SHALL hold, from the left: the back button, the minimap (see `kiosk-site-plan`), the tools in the order Licht, Steckdosen, Fenster / Klima, Melder, Präsenz, Audio, then, pushed to the right, the "Details" toggle, the region-off action and the settings button. Every tool SHALL be a button with its icon and its name, at least 44 px high and 44 px wide, with the name as its accessible name; the active tool SHALL be marked by more than colour alone and exposed as pressed to assistive technology. From a content width of 600 px on the header SHALL be 88 px high and every tool, the "Details" toggle included, SHALL show its icon above its name and be at least 64 px wide and 72 px high; at 1024 px width every tool SHALL show its name, with either debug mode and also in the tool Audio. Where the row is too narrow for every name, the tools other than the active one SHALL show their icon only. Below a content width of 600 px the header SHALL be 48 px high and the tools SHALL stand in a row of their own directly below it, icons only, fixed while the page scrolls. The tool Präsenz SHALL be offered only while the debug mode is on (see `kiosk-frame`). The header SHALL NOT change its height with the tool, the view or the debug mode and SHALL NOT scroll sideways at any width from 360 px up.

#### Scenario: Tablet
- **WHEN** the plan page is open at 1024 × 600 px with the debug mode off
- **THEN** the header shows back button, minimap, "Licht", "Steckdosen", "Fenster / Klima", "Melder", "Audio" and the settings button in one row of 88 px, each tool with its icon above its name

#### Scenario: Narrow row
- **WHEN** the tool Licht shows the region Pool-Garten with two lights on at 1024 px width and the debug mode on
- **THEN** every control of the header is visible and every tool shows its name

#### Scenario: Row too narrow for the names
- **WHEN** the plan page is open at 640 px width with the debug mode on
- **THEN** every control of the header is visible, the active tool shows its name, and tools that do not fit with their name show their icon

#### Scenario: House plan keeps its size
- **WHEN** the tool Licht shows the region Haus at 1024 × 600 px
- **THEN** the plan is as wide as the content area, and header, plan and status row are visible above the audio bar without scrolling

#### Scenario: Phone
- **WHEN** the plan page is open at 390 × 844 px
- **THEN** the header is 48 px high, the tools form a row of icons below it, each at least 44 × 44 px, and nothing scrolls sideways

#### Scenario: Name for assistive technology
- **WHEN** a tool shown as an icon is read by a screen reader
- **THEN** it is announced with its name and whether it is the active tool

#### Scenario: Präsenz in debug mode only
- **WHEN** the debug mode is off
- **THEN** the tool bar offers no tool "Präsenz"
