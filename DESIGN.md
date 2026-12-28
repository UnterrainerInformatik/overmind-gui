---
name: Overmind GUI
description: Dark, calm wall-tablet interface where the house plan is the switchboard.
colors:
  bg: "#121212"
  surface-1: "#1e1e1e"
  surface-2: "#2a2a2a"
  surface-3: "#3a3a3a"
  text-high: "rgba(255, 255, 255, 0.87)"
  text-medium: "#bdbdbd"
  text-disabled: "#8a8a8a"
  text-on-fill: "#ffffff"
  text-on-light: "rgba(0, 0, 0, 0.87)"
  divider: "rgba(255, 255, 255, 0.12)"
  border: "#8a8a8a"
  focus: "#90caf9"
  selected: "#1976d2"
  highlight: "#4fc3f7"
  accent: "#4db6ac"
  accent-fill: "#004d40"
  accent-dark: "#02120f"
  on: "#707000"
  on-edge: "#c8b400"
  off: "#18306f"
  off-edge: "#5c7ce0"
  offline: "#616161"
  ok: "#2e7d32"
  ok-text: "#66bb6a"
  warning: "#ffb300"
  warning-text: "#ffb300"
  error: "#d50000"
  error-dark: "#7f0000"
  error-text: "#ff8a80"
  info: "#37474f"
  info-text: "#64b5f6"
  open: "#ff4600"
  tilted: "#a0a000"
  heat: "#b85400"
  cool: "#1565c0"
  neutral: "#00796b"
  power-supply: "#4cd964"
  power-draw: "#ff9800"
  power-use: "#ff7800"
  filter: "#4db6ac"
  album: "#ffb74d"
  disconnected: "#1a0000"
typography:
  time-entry:
    fontFamily: "Roboto, sans-serif"
    fontSize: "48px"
    fontWeight: 500
  display:
    fontFamily: "Roboto, sans-serif"
    fontSize: "28px"
    fontWeight: 400
  headline:
    fontFamily: "Roboto, sans-serif"
    fontSize: "24px"
    fontWeight: 400
  title:
    fontFamily: "Roboto, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "20px"
  body:
    fontFamily: "Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "20px"
  body-small:
    fontFamily: "Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "16px"
  label:
    fontFamily: "Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
rounded:
  s: "4px"
  m: "8px"
  l: "12px"
  full: "9999px"
spacing:
  sp-1: "4px"
  sp-2: "8px"
  sp-3: "12px"
  sp-4: "16px"
  sp-5: "24px"
  sp-6: "32px"
components:
  tile-on:
    backgroundColor: "{colors.on}"
    textColor: "{colors.text-on-fill}"
    rounded: "{rounded.m}"
    height: "78px"
  tile-off:
    backgroundColor: "{colors.off}"
    textColor: "{colors.text-on-fill}"
    rounded: "{rounded.m}"
    height: "78px"
  tile-group:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    rounded: "{rounded.m}"
  link-tile:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    typography: "{typography.body-small}"
    rounded: "{rounded.m}"
    height: "60px"
  tool-button:
    textColor: "{colors.text-high}"
    typography: "{typography.body-small}"
    rounded: "{rounded.m}"
  tool-button-active:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.text-on-fill}"
  info-bar:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text-high}"
    typography: "{typography.body}"
    height: "32px"
    padding: "0 12px"
  info-bar-error:
    backgroundColor: "{colors.error}"
    textColor: "{colors.text-on-fill}"
  page-header:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    height: "48px"
  audio-bar:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    height: "60px"
  list-row:
    textColor: "{colors.text-high}"
    typography: "{typography.body}"
    height: "56px"
    padding: "0 4px"
  stream-chip:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    typography: "{typography.body-small}"
    rounded: "{rounded.m}"
    height: "44px"
  dialog:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-high}"
    rounded: "{rounded.l}"
    padding: "16px 24px 12px"
---

# Design System: Overmind GUI

## Overview

**Creative North Star: "The Living Switchboard"**

The house plan is the switchboard. Every lamp, plug, window and speaker sits at its real place on the real map, and the map behaves like a well-labelled panel on the wall: big, sturdy targets, states that read from two metres away, nothing playful. Around the plan the frame is a plain dark room: a status line on top, the audio bar at the bottom, and between them either the start page's switchboard of tiles or the plan with its tool bar.

The surface is dark and quiet by default. Colour means something: a filled tile is a device that is on or off, amber and red only appear when something needs attention, and a dark red page means the server connection is gone. Decoration, gradients and glow do not exist here; depth comes from lighter greys and thin lines, never from shadows on tiles.

The wall tablet (1024x600) is the reference screen. Every layout is judged there first, by taps and by legibility at arm's length; phone and PC follow.

**Key Characteristics:**
- Dark only, neutral greys, no light theme.
- Two state colours do most of the work: On and Off.
- Flat tiles with thin edges; shadows only on floating parts (dialogs, menus, popovers).
- Fixed chrome: 32 px status line, 48 px page header, 60 px audio bar; none of them changes height.
- One type family (Roboto) on a six-step scale, nothing below 12 px.

## Colors

A neutral dark palette with two saturated state fills and a strict severity scale; every colour is a token from `src/styles/tokens/_colors.scss` or the Vuetify theme.

### Primary
- **On** (#707000): fill of a switch, tile or plan symbol whose device is on; the active button of a multi-state row gets the On edge (#c8b400).
- **Off** (#18306f): fill of a switch, tile or plan symbol whose device is off, darker than On so the devices that are on stand out (1.5:1 to the page, white text 12.4:1); the lighter edge (#5c7ce0, 4.8:1 to the page) shows its shape. In the status row of the plan the "aus" dot carries that edge.
- **Offline** (#616161): a device that does not answer, always with the `link_off` symbol.

### Secondary
- **Selected** (#1976d2): the chosen one of a set, such as the active tool of the plan tool bar.
- **Highlight** (#4fc3f7): interactive icons of link tiles and volume sliders.
- **Accent** (#4db6ac) / **Accent fill** (#004d40): marks and icons; a filled accent carries white text. Tiles whose active state is the accent (Urlaub, Sunblocker) use the very dark accent (#02120f) with the accent fill as edge.

### Tertiary
- **Severity:** ok (#2e7d32), warning (#ffb300, the only light fill, carries dark text), error (#d50000), info (#37474f); as text on surfaces ok-text (#66bb6a), warning-text (#ffb300), error-text (#ff8a80), info-text (#64b5f6).
- **Plan data:** window open (#ff4600) and tilted (#a0a000); climate heat (#b85400), cool (#1565c0), neutral (#00796b).
- **Energy bars:** supply (#4cd964) when the house feeds a source (grid feed-in, battery charging), draw (#ff9800) when it takes from one, use (#ff7800) for consumer groups, so a consumer is not read as drawing from the grid.
- **Search:** filter (#4db6ac) and album (#ffb74d), each with a 14 % tint.

### Neutral
- **Background** (#121212), **Surface 1** (#1e1e1e) for bars, headers, tiles and dialogs, **Surface 2** (#2a2a2a) for the idle status line and hovered chips, **Surface 3** (#3a3a3a) for the active row of a list.
- **Text:** high (87 % white), medium (#bdbdbd), disabled (#8a8a8a); full white on every state fill.
- **Lines:** divider (12 % white) between parts; border (#8a8a8a) for control edges; focus ring (#90caf9), at least 3:1 against every surface.

### Named Rules
**The Red Means Trouble Rule.** Red is reserved for alarms and errors. A device that is merely unreachable is grey, never red.

**The Red Room Rule.** A dark red page background (#1a0000) means the live connection is lost. It is wanted and must never be softened or reused for anything else.

**The Data Is Not a Token Rule.** Temperature scales, lamp colours, album tints and placeholder covers are data colours and live in their own code, not in the token set.

## Typography

**Body Font:** Roboto, sans-serif, for everything. Neutral and highly legible at small sizes; the product's voice lives in plain German labels, not in typefaces. Status values (watts, temperatures, dates) use the same face; bold marks the key word of a tile label ("Rollos **Erdgeschoß** runter").

### Hierarchy
- **Time entry** (500, 48 px): the chosen hour and minute of a time entry (wake alarm editor) and the digits on the keys of the alarm's number pad, nothing else.
- **Display** (400, 28 px): large symbols and the biggest values of a tile.
- **Headline** (400, 24 px): tool-bar icons, prominent values.
- **Title** (400, 20 px, line 20 px): tile labels on the start page.
- **Body** (400, 16 px, line 20 px): list names, status line, dialog content, plan labels on the phone.
- **Body small** (400, 14 px, line 16 px): link tile labels, tool-bar labels, chips, plan text on the house view.
- **Label** (400, 12 px, line 16 px): captions, section heads in caps ("HÄUFIG"), second lines. Nothing smaller anywhere.

**The Arm's Length Rule.** Anything read on the wall tablet in passing is at least 14 px; `npm run lint` rejects sizes off the scale, and 48 px outside a time entry and the number pad.

## Layout

- Reference viewport 1024x600; then PC (1920x1080) and phone (390x844, emergency use). Breakpoint: 600 px (below it rows wrap into two lines and floors stack); a few parts adapt at 420 px and 760 px.
- Spacing is a 4 px grid (4, 8, 12, 16, 24, 32); Vuetify's `pa-1` to `pa-6` are legal.
- Fixed chrome: status line 32 px on top (plus safe area), page header 48 px below it on every kiosk page except the start page (88 px on the plan page from 600 px width), audio bar 60 px at the bottom. Content sizes itself from `--app-height` minus these, never from `vh`.
- Start page: a status row (weather, waste dates, energy panel, water meter), then "Häufig" as a grid of 78 px action tiles and multi-state groups, then "Haus und Garten" as one row of 60 px link tiles and the settings button.
- Plan page: tool bar on top, map below filling the rest; the three floors of the house side by side on the tablet; legend and region name in the bottom corners.
- Safe areas: bars let their background run to the screen edge and pad their content by the insets.

**The Fixed Frame Rule.** The status line and audio bar never change height or move; an alarm recolours the status line, it never shifts content. Only dialogs may cover the audio bar.

## Elevation & Depth

Flat. Layers are told apart by lighter greys (background, then surface 1, 2, 3) and 1 px divider lines, not by shadows. Tiles, rows, bars and the plan carry no shadow.

**Shadow Vocabulary** (floating parts only):
- `--shadow-1` (Vuetify elevation 2): small popovers on the audio plan map.
- `--shadow-2` (elevation 6): floating panels (equaliser, balance, connection recovery).
- `--shadow-3` (elevation 12): dragged rows in the playlist editor.

Layer order: content 0, raised 10, fixed 100, bars 200, menus 300, dialogs 400, notices 500, alarm 600; use the `--z-*` names, never raw numbers of 10 or more.

**The Flat Panel Rule.** If it is attached to the page, it has no shadow. Only something that floats above the page may cast one.

## Shapes

Gently rounded throughout: 8 px (`--radius-m`) for tiles, rows, cards, tool buttons and chips; 12 px (`--radius-l`) for dialogs; 4 px for inputs; full pills for dots and round state symbols. Plan symbols are circles on the map. Fullscreen dialogs and the bars at the screen edge stay square. Edges are 1 px: divider for separation, border grey for control outlines, the state edge colour on an active multi-state button.

## Components

### Action tiles (switches)
Sturdy, full-colour buttons. 78 px high on the tablet, 8 px radius, filled On or Off, white text and a round power symbol at the left; the label may span up to three lines with the key word in bold. Tap toggles; there is no hover-only information.

### Multi-state groups
A titled group on surface 1 ("Alle", "Rollos 1.Stock") with one button per state side by side. The active state is marked by fill, edge (#c8b400) and bold label together, never by colour alone. Example: daheim / schlafen / WEG.

### Link tiles
Calm entries to the plan tools: surface 1 with a thin border, a 28 px highlight icon over a 14 px label, 60 px high. The settings button is a square icon-only tile at the end of the row.

### Plan tool bar
A row of tool buttons (icon over label, 14 px) on surface 1 with a bottom divider, the minimap as back button at the left. The active tool is filled Selected (#1976d2) with an underline; hover and pressed use the 8 % and 16 % white overlays.

### Plan symbols
Round markers at the device's real position: filled On or Off with a white symbol, or the live value (watts, temperature) inside the circle. Rooms take the state fill as a translucent wash. Labels on the map sit on a light pill under dark text or a dark scrim under light text.

### Status line (info bar)
32 px, full width, 16 px text: date and time at the left when idle (surface 2). Messages recolour the whole bar by severity (info, ok, warning with dark text, error) and may pulse between the colour and its dark end; with reduced motion the colour stands still.

### Audio bar
60 px footer on surface 1, a thin line in the current zone's colour along its top edge. Zone and title at the left, transport buttons (28 px icons, full bar height, square) in the middle, seek slider and quick buttons at the right.

### Lists and rows
56 px rows with a divider line, 16 px name over a 12 px caption, trailing state and actions; the active row sits on surface 3 in compact form. Lists have explicit loading, empty and error states.

### Chips
Stream chips: 44 px, 8 px radius, surface 1 with border, a coloured band for the zone, 14 px name over 12 px title. Vuetify chips elsewhere stay pills.

### Dialogs and popups
Surface 1, 12 px radius, head padding 16/24/12 px, a 48 px back or close button. Popups on the tablet are about 960x530 px, never cover the status line, and may cover the audio bar.

### Controls in general
Every tap target is at least 44x44 px (an invisible hit area enlarges small icon buttons); a destructive action stands last in its row with 8 px extra distance and asks for confirmation. Keyboard focus shows a 2 px #90caf9 ring.

## Do's and Don'ts

### Do:
- **Do** take every colour, size, radius, z-index and spacing from the tokens (`--c-*`, `--fs-*`, `--radius-*`, `--sp-*`, `--z-*`); `npm run lint` checks them.
- **Do** design for 1024x600 first and count taps there; keep the frequent actions one tap on the start page.
- **Do** mark a state by more than colour: symbol, edge, weight or text alongside the fill.
- **Do** put full white (#ffffff) text on state fills and dark text on the warning fill.
- **Do** keep tiles flat: surface greys and 1 px lines for separation.
- **Do** honour `prefers-reduced-motion`: pulses become solid colours.

### Don't:
- **Don't** use red (#d50000, #ff8a80) for anything but alarms and errors; an unreachable device is offline grey.
- **Don't** change the height of the status line, page header or audio bar, or shift content when an alarm arrives.
- **Don't** put shadows on tiles, rows or bars.
- **Don't** use type below 12 px or sizes off the scale.
- **Don't** reintroduce a light theme.
- **Don't** soften or remove the dark red background of a lost connection.
