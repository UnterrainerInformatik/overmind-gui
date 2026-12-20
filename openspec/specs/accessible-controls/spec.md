# accessible-controls Specification

## Purpose

Makes every single control of the GUI usable by touch, keyboard and assistive technology: large
enough to hit, named, with a visible focus, and without motion for users who ask for none.

## Requirements

### Requirement: Minimum touch target

Every control that reacts to a tap or click (button, icon button, link, chip that filters or
switches, list row action, slider thumb) SHALL have a hit area of at least 44x44 CSS px on every
page and in every dialog. Controls whose drawn size is smaller SHALL keep their drawn size and
react in the larger area around them. The hit areas of two controls SHALL NOT overlap. The symbols
placed on the plans are not covered by this requirement. Meeting this requirement SHALL NOT
change the height of the info bar or of the audio bar.

#### Scenario: Small icon button in a row
- **WHEN** the user taps 10 px beside the drawn edge of the retry button of a migration row
- **THEN** the retry action runs

#### Scenario: Neighbouring buttons
- **WHEN** two icon buttons stand side by side in a row of the camera management
- **THEN** each has a hit area of at least 44x44 px, and a tap between them reaches exactly one
  of them

#### Scenario: Event filter
- **WHEN** the event page is shown on the 1024x600 tablet
- **THEN** every filter control is at least 44 px high

#### Scenario: Bars keep their height
- **WHEN** any kiosk page is shown on the 1024x600 tablet
- **THEN** info bar and audio bar have the same height as before, and the content area stays
  1024x508 px

### Requirement: Destructive actions stand apart

A control that deletes something SHALL be separated from the hit area of the nearest other control
by at least 8 CSS px, SHALL be the last action of its row or group, and SHALL ask for confirmation
before it deletes.

#### Scenario: Delete beside edit
- **WHEN** a camera row shows edit and delete
- **THEN** delete is the last action, and at least 8 px lie between the hit areas of the two

#### Scenario: Delete asks first
- **WHEN** the user taps a delete control
- **THEN** a confirmation is shown, and nothing is deleted until the user confirms

### Requirement: Accessible names

Every control SHALL have an accessible name in the GUI language that says what it does. This covers
icon-only buttons and links, sliders, switches, selects, text and date fields, and embedded frames.
A progress indicator SHALL either have an accessible name and expose its value, or be hidden from
assistive technology when the same value is shown as text beside it. Loading indicators SHALL
have a name that says something is loading.

#### Scenario: Icon button
- **WHEN** a screen reader focuses the copy button of an appliance row
- **THEN** it announces a name such as "Copy ID", not "button"

#### Scenario: Slider
- **WHEN** a screen reader focuses the seek slider or a volume slider
- **THEN** it announces the slider's name and its value

#### Scenario: Progress bar with text beside it
- **WHEN** a power bar of the overview shows its value as text
- **THEN** the bar is not announced a second time

#### Scenario: Embedded frame
- **WHEN** the audio page embeds Music Assistant
- **THEN** the frame has a title

#### Scenario: Automated check
- **WHEN** axe-core runs on any page of the GUI
- **THEN** it reports no control without an accessible name

### Requirement: Tooltips are an addition

No control SHALL depend on a hover tooltip to be understood: what a tooltip says SHALL also be the
accessible name of its control or visible text. Tooltip content SHALL be shown as plain text.

#### Scenario: Touch device
- **WHEN** a control with a tooltip is used on the tablet, where the tooltip never appears
- **THEN** its accessible name carries the same meaning

#### Scenario: Plain text
- **WHEN** a tooltip is shown
- **THEN** its content is rendered as text, and markup in a translation is not interpreted

### Requirement: Visible keyboard focus

Every focusable element SHALL show a clearly visible focus ring while it has the focus through the
keyboard, with a contrast of at least 3:1 against the surface around it. The ring SHALL look the
same on all pages. Focus given by touch or mouse SHALL NOT show the ring.

#### Scenario: Tab to a kiosk tile
- **WHEN** the user moves the focus to a switch tile of the overview with the Tab key
- **THEN** the tile shows the focus ring

#### Scenario: Tap on a tile
- **WHEN** the user taps the same tile on the tablet
- **THEN** no focus ring stays on the tile

#### Scenario: Plan elements
- **WHEN** the focus moves to an element of the plan with the keyboard
- **THEN** the element shows the focus ring

### Requirement: Reduced motion

While the device asks for reduced motion (`prefers-reduced-motion: reduce`), the GUI SHALL NOT run
animations or animated transitions: states change at once. Information SHALL NOT be lost by
this: a state that is shown by a pulse stays visible by its colour, a text that scrolls is shown
standing.

#### Scenario: Flip card
- **WHEN** reduced motion is set and a card turns to its back side
- **THEN** the back side is shown at once, without the turning movement

#### Scenario: Dialog
- **WHEN** reduced motion is set and a dialog or menu opens
- **THEN** it appears at once

#### Scenario: No preference
- **WHEN** the device does not ask for reduced motion
- **THEN** animations and transitions run as before

### Requirement: Page heading

Every page SHALL have exactly one first-level heading that names the page. On kiosk pages this is
the title of the page header; on classic pages it is the title in the app bar.

#### Scenario: Classic page
- **WHEN** the appliances page is open
- **THEN** its title in the app bar is the only first-level heading of the document

#### Scenario: Kiosk page
- **WHEN** the events page is open
- **THEN** the title of the page header is the only first-level heading of the document
