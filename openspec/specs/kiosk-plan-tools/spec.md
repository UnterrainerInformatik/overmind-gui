# kiosk-plan-tools Specification

## Purpose
Gives the kiosk one plan page for the whole site whose tool bar decides what the plan shows and operates: lights, plugs, windows and climate, detectors, presence or audio. A change of subject is one tap and the region shown stays.

## Requirements

### Requirement: One plan page with tools

The kiosk SHALL have one plan page. It SHALL offer the tools Licht, Steckdosen, Fenster / Klima, Melder, Präsenz and Audio, exactly one active at a time. With one of the first five tools active the plan SHALL show and operate what the page of that name showed and operated before this capability existed: the same appliances at the same places, with the same icons, cards, areas, colours, dialogs and taps, in every view of `kiosk-site-plan`. The tool Audio follows `kiosk-audio-plan-popup`. Apart from the tool bar, the map with its list and the status row, the plan page SHALL show nothing; it SHALL have no tiles of its own.

#### Scenario: Lights as before
- **WHEN** the tool Licht shows the region Haus at 1024 × 600 px
- **THEN** every light is where it was on the lights page and a tap switches it

#### Scenario: Climate as before
- **WHEN** the tool Fenster / Klima shows the region Haus
- **THEN** window contacts, temperature cards, air conditioners and the heat pump are shown and operated as on the page "Fenster / Klima" before

#### Scenario: Nothing below the plan
- **WHEN** any tool shows the region Haus at 1024 × 600 px
- **THEN** tool bar, map and status row are visible between info bar and audio bar without scrolling, and no tile is shown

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

### Requirement: Change of tool

A tap on a tool SHALL make it the active tool at once, without leaving the page. The view shown (site overview or region) SHALL stay the same. Changing the tool SHALL NOT switch anything and SHALL NOT send a command. The map SHALL show the new tool's elements as soon as their state is loaded, and SHALL NOT show elements of the tool left. An open detail dialog SHALL close.

#### Scenario: One tap
- **WHEN** the tool Licht shows the region Garten oben and the user taps "Fenster / Klima"
- **THEN** the region Garten oben is shown with the window contacts and climate devices, and no light is drawn

#### Scenario: Nothing switched
- **WHEN** the user changes from Licht to Steckdosen and back
- **THEN** no appliance has changed its state

### Requirement: Address per tool

Every tool SHALL have its own address, so that a tool can be opened by a link, survives a reload and is left by the device's back action like a page: `/app/kioskplan/lights`, `/plugs`, `/climate`, `/detectors`, `/presence` and `/audio`. `/app/kioskplan` without a tool SHALL open the remembered tool. The addresses of the former pages SHALL keep working and open the plan in their tool: `/app/kiosklights` Licht, `/app/kioskplugs` Steckdosen, `/app/kioskcontact` Fenster / Klima, `/app/kioskmovement` Melder, `/app/kioskpresence` Präsenz. An unknown tool in the address SHALL open the remembered tool. The tool Präsenz SHALL be reachable by its address in either debug mode.

#### Scenario: Old address
- **WHEN** `/app/kioskcontact` is opened
- **THEN** the plan page is shown with the tool Fenster / Klima

#### Scenario: Reload
- **WHEN** the browser is reloaded while the tool Melder shows the region Haus
- **THEN** the tool Melder shows the region Haus again

#### Scenario: Unknown tool
- **WHEN** `/app/kioskplan/nothing` is opened and the remembered tool is Steckdosen
- **THEN** the tool Steckdosen is shown

### Requirement: Last tool is remembered

The plan SHALL remember per device the last active tool among Licht, Steckdosen, Fenster / Klima, Melder and Präsenz, and use it whenever the plan is opened without naming a tool. The tool Audio SHALL NOT be remembered. Without a remembered tool, or when it cannot be used, the tool Licht SHALL be used. When browser storage is unavailable the plan SHALL still work.

#### Scenario: Überblick tile
- **WHEN** the user last used the tool Fenster / Klima and taps the tile "Überblick" on the overview
- **THEN** the site overview is shown with the tool Fenster / Klima

#### Scenario: Audio is not remembered
- **WHEN** the user goes from Melder to Audio, then to the overview, and opens the plan without naming a tool
- **THEN** the tool Melder is shown

#### Scenario: First use
- **WHEN** nothing is remembered
- **THEN** the tool Licht is shown

### Requirement: Details toggle in the tool bar

With the tool Licht, Steckdosen or Präsenz active, the header SHALL show a toggle "Details" with an icon and the accessible name "Details anzeigen". While it is on, a tap on an element SHALL open its detail dialog instead of switching it, as the tile "Details anzeigen" did. The toggle SHALL show whether it is on, SHALL be off each time the plan page is opened and SHALL keep its state across a change of tool and view. The tools Fenster / Klima and Melder SHALL always open the detail dialog on a tap and SHALL show no toggle; the tool Audio SHALL show none.

#### Scenario: Details on
- **WHEN** the tool Licht is active, the user turns "Details" on and taps a light
- **THEN** the light's detail dialog opens and the light keeps its state

#### Scenario: Off after coming back
- **WHEN** the user turned "Details" on, goes to the overview and opens the plan again
- **THEN** "Details" is off and a tap on a light switches it

#### Scenario: No toggle
- **WHEN** the tool Melder is active
- **THEN** no "Details" toggle is shown and a tap on a detector opens its dialog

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
