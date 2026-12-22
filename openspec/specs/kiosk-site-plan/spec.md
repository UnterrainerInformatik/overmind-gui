# kiosk-site-plan Specification

## Purpose
Lets the kiosk plan pages show more than the house: the garden around it and the pool garden as regions of one site map, with a site overview and a minimap to move between them, so that every region is shown at a size that can be operated on the 1024 x 600 tablet.

## Requirements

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

### Requirement: Site overview

The site overview SHALL show the whole site map: both plots to scale, the ground floor at its place, the basement and the first floor as insets. At 1024 x 600 px the map SHALL be 536 x 436 px with the list of the four regions beside it. Every element of the page SHALL be a dot at its place in the colour of its state; the dots SHALL follow live state changes. Nothing SHALL be switched in the site overview: a tap on a dot SHALL act as a tap on the region or floor below it. A tap on a garden region, on the map or in the list, SHALL open that region. A tap on a floor SHALL open the house. Each row of the list SHALL show the region's name and a short state of the page's elements in it.

#### Scenario: Lights as dots
- **WHEN** the site overview of the lights page is shown and five lights of the house are on
- **THEN** every light is a dot at its place on the ground floor or on an inset, the five in the colour for on

#### Scenario: Tap on a garden
- **WHEN** the user taps inside the Pool-Garten on the map
- **THEN** the region Pool-Garten opens

#### Scenario: Tap on a floor
- **WHEN** the user taps the basement inset at 1024 x 600 px
- **THEN** the region Haus opens

#### Scenario: No switching
- **WHEN** the user taps the dot of a light on the ground floor
- **THEN** the region Haus opens and the light keeps its state

#### Scenario: State in the list
- **WHEN** two lights of Garten unten are on
- **THEN** the row "Garten unten" says that two are on

#### Scenario: Live change
- **WHEN** a light is switched on elsewhere while the site overview is shown
- **THEN** its dot takes the colour for on without a reload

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

### Requirement: Garden region

A garden region SHALL show its rectangle of the site map, as large as the space allows with the proportions kept. Elements of the region SHALL be drawn and operated like elements of the house: same icons, cards, areas, colours, dialogs and taps. The part of the house inside the cut-out SHALL be display only: the house's elements of the page SHALL appear as small dots in the colour of their state, a frame labelled "Haus öffnen" SHALL lie over the house, and a tap on it SHALL open the region Haus. Beside the map the region's elements of the page SHALL be listed as tiles with name and state; a tap on a tile SHALL do what a tap on the element on the map does. A region without elements of the page SHALL show the map and a text that it has none.

#### Scenario: Garden light
- **WHEN** the region Pool-Garten of the lights page is shown and the user taps the light "Pergola" on the map
- **THEN** the light switches as a light of the house does

#### Scenario: Tile switches too
- **WHEN** the user taps the tile "Pergola" in the list
- **THEN** the light switches, and map and tile show the new state when the server reports it

#### Scenario: House is display only
- **WHEN** the region Garten oben of the lights page is shown
- **THEN** the lights of the ground floor are small dots, the frame "Haus öffnen" lies over the house
- **AND** a tap anywhere in the frame opens the region Haus without switching a light

#### Scenario: Empty region
- **WHEN** the region Garten unten of the Präsenz page has no element
- **THEN** the map is shown and the list says that the region has no devices

### Requirement: Region off

With the tool Licht active, while a garden region or a single floor is shown, the page header SHALL offer the action "<region> aus (n)", n being the number of lights of the region that are on. A tap SHALL switch off all lights of the region that are on and no other. With no light on the action SHALL NOT be offered. It SHALL NOT be offered in the site overview or with any other tool.

While the region Haus is shown with all three floors, the status row below the plan SHALL offer one action "<floor> aus (n)" per floor that has a light on, in the floors' order on the plan (Keller, Erdgeschoß, 1. Stock), n being the number of lights of that floor that are on. A tap SHALL switch off the lights of that floor that are on and no other. The row SHALL keep its height, so the plan does not change its size when an action appears or goes.

#### Scenario: Switch a region off
- **WHEN** the region Pool-Garten is shown with the lights "Pergola" and "Hütte" on
- **THEN** the header offers "Pool-Garten aus (2)"
- **AND** a tap switches off exactly these two lights

#### Scenario: Nothing on
- **WHEN** no light of the shown garden region is on
- **THEN** the action is not offered

#### Scenario: One action per floor on the whole house plan
- **WHEN** the region Haus is shown at 1024 x 600 px with three lights on in the basement, none on the ground floor and one on the first floor
- **THEN** the status row offers "Keller aus (3)" and "1. Stock aus (1)" and no action for the ground floor
- **AND** the header offers no "aus" action
- **AND** a tap on "Keller aus (3)" switches off exactly these three lights

### Requirement: Alarm on overview and minimap

While an appliance with a plan position is in alarm (a flood detector reporting water, an entry of a triggered intrusion alarm), the floor or garden region holding it SHALL pulse red about once per second in the site overview and in the minimap, on every plan page, whatever the page shows. With `prefers-reduced-motion` it SHALL have a fixed red frame instead. The pulse SHALL end when the alarm ends. It SHALL NOT move or resize anything.

#### Scenario: Water in the basement
- **WHEN** a flood detector placed in the basement reports water and the lights page shows the site overview
- **THEN** the basement inset pulses red

#### Scenario: Minimap
- **WHEN** the same alarm is active and the region Garten oben is shown
- **THEN** the basement pulses red on the minimap

#### Scenario: Reduced motion
- **WHEN** the same alarm is active on a device that asks for reduced motion
- **THEN** the basement has a fixed red frame and nothing is animated

#### Scenario: Alarm over
- **WHEN** the flood detector reports dry again
- **THEN** the basement stops pulsing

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

### Requirement: Floors apart on narrow screens

Below a content width of 600 px the region Haus SHALL be replaced by three regions, one per floor, each showing its floor's part of the house plan over the available width. There, a tap on a floor in the site overview or the minimap SHALL open that floor. From 600 px on, the three floors SHALL be shown side by side. The limit SHALL depend on the width only, not on the kind of device, and SHALL apply when the width changes. A remembered floor SHALL open as the region Haus on a wide screen, and a remembered Haus as the ground floor on a narrow one.

#### Scenario: Phone
- **WHEN** the lights page is opened at 390 x 844 px without a remembered view
- **THEN** the ground floor alone is shown over the width, with its lights tappable

#### Scenario: Floor from the overview
- **WHEN** the user taps the first floor inset in the site overview at 390 x 844 px
- **THEN** the first floor is shown

#### Scenario: Tablet keeps all floors
- **WHEN** the page is shown at 1024 x 600 px
- **THEN** the three floors are side by side and no floor region is offered

#### Scenario: Window made narrow
- **WHEN** the region Haus is shown and the window is made 500 px wide
- **THEN** the ground floor is shown

### Requirement: Transition between views

A change of view SHALL be shown with a short zoom transition of at most 300 ms. With `prefers-reduced-motion` the change SHALL be immediate. Elements SHALL be tappable as soon as the transition ends.

#### Scenario: Change with motion
- **WHEN** the user opens the region Pool-Garten from the site overview
- **THEN** the view zooms in and is operable within 300 ms

#### Scenario: Reduced motion
- **WHEN** the device asks for reduced motion
- **THEN** the new view appears at once

### Requirement: Plan fits the content width

On every plan tool and at every width, the plan with its side column SHALL end inside the page's
content area: the distance from the plan's right edge to the right edge of the viewport SHALL equal
the distance from its left edge to the left edge of the viewport. Nothing of the plan SHALL be cut
off at the right, and the page SHALL NOT scroll sideways.

#### Scenario: Tablet
- **WHEN** the lights tool shows the region Haus at 1024 x 600 px
- **THEN** the plan's right edge is 12 px from the right edge of the viewport, as its left edge is from the left

#### Scenario: Desktop
- **WHEN** the climate tool is shown at 1920 x 1080 px
- **THEN** no part of the plan lies beyond the right edge of the content area

#### Scenario: Phone
- **WHEN** a floor is shown at 390 x 844 px
- **THEN** the floor ends inside the content area and the page has no horizontal scroll

### Requirement: Region Haus fits the height

From 600 px viewport width on, the region Haus SHALL be scaled down when the three floors at the full content width would not fit between the page header and the audio bar together with everything the active tool shows below the plan (its status row and any further rows, such as the Audio tool's row of room chips). It SHALL then be exactly as large as fits, centred in the content area, with every element at the same place relative to the plan. When it fits at the full content width, its size SHALL NOT change. The rows below the plan SHALL keep the width they have at the full content width. Below 600 px the region Haus SHALL keep the sizing of "Floors apart on narrow screens".

#### Scenario: Audio tool with room chips on the tablet
- **WHEN** the Audio tool shows the region Haus at 1024 x 600 px and the audio state has rooms without an area, so a row of room chips stands below the plan
- **THEN** the tool bar, the whole house plan, the room chips and the stream chips are visible above the audio bar
- **AND** the page does not scroll

#### Scenario: Real tablet size
- **WHEN** the Audio tool shows the region Haus with a row of room chips at 1020 x 590 px
- **THEN** the page does not scroll

#### Scenario: Plan that already fits
- **WHEN** the lights tool shows the region Haus at 1024 x 600 px
- **THEN** the plan keeps its size, 12 px from the left and the right edge of the viewport

#### Scenario: A row appears
- **WHEN** a row of room chips appears below the plan while the Audio tool is open
- **THEN** the plan is scaled down so that the page still does not scroll, without a reload
