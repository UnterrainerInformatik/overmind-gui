# kiosk-frame Specification

## Purpose

Gives every kiosk page the same frame: the kiosk bars instead of the classic navigation, one page
header with back button, title and settings button, and a document title, however the page was
opened.

## Requirements

### Requirement: Kiosk frame follows the page

Whether the app shows the kiosk frame (info bar, alarm messages, audio bar, no drawer and no app
bar) or the classic frame (drawer and app bar) SHALL depend only on the page that is open, not on
the pages opened before it. Every kiosk page (overview, plan with each of its tools,
camera, audio, Personen, events, archive) SHALL show the kiosk frame, with or without a popup
(capability `kiosk-popups`) open over it; every other page SHALL show the classic frame. The
classic frame SHALL NOT be visible at any moment while a kiosk page loads.

#### Scenario: Reload on a sub page
- **WHEN** the events page `/app/kioskpersonenevents` is reloaded, or opened by a direct link
- **THEN** it is shown with the info bar and the audio bar, without drawer and app bar

#### Scenario: Reload by connection recovery
- **WHEN** connection recovery reloads the app while the migrations popup is open over the overview
- **THEN** the overview comes back in the kiosk frame with the popup open, and alarm messages are shown in the info bar

#### Scenario: Classic page after a kiosk page
- **WHEN** the user opens the classic view from the kiosk settings menu
- **THEN** the classic page is shown with drawer and app bar, without info bar and audio bar

#### Scenario: No flash of the classic frame
- **WHEN** a kiosk page is loaded
- **THEN** drawer and app bar are not shown, not even briefly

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

### Requirement: Page title per page

Every kiosk page SHALL have a title in the app's language that tells it apart from the others:
the plan page the name of its active tool ("Licht", "Steckdosen", "Fenster / Klima", "Melder",
"Präsenz", "Audio"), the other pages "Saugroboter", "Wecker", "Kamera", "Audio", "Personen", "Events", "Archiv" and, for the overview,
"Übersicht". The popups SHALL have the titles "Kameras", "Migrationen", "Personen verwalten" and
"System". On every page of the app, kiosk or classic, the document title SHALL be the page's
title followed by " – Overmind", and SHALL follow a change of page and of language; an open popup
SHALL NOT change it.

#### Scenario: Title of a floor plan page
- **WHEN** the plan page is open with the tool Präsenz
- **THEN** the main heading is "Präsenz" and the document title is "Präsenz – Overmind"

#### Scenario: Change of tool
- **WHEN** the user changes from the tool Licht to the tool Melder
- **THEN** the document title changes to "Melder – Overmind"

#### Scenario: Change of page
- **WHEN** the user goes from the plan page to the overview
- **THEN** the document title changes to "Übersicht – Overmind"

#### Scenario: Classic page
- **WHEN** the classic page "Geräte" is open
- **THEN** the document title is "Geräte – Overmind"

#### Scenario: Popup open
- **WHEN** the camera management popup is open over the overview
- **THEN** the popup's heading is "Kameras" and the document title is "Übersicht – Overmind"

### Requirement: Settings button and menu

Every kiosk page SHALL show one settings button with a gear icon, at least 44 × 44 px, with the
accessible name "Einstellungen": at the right end of the page header, and on the overview at the
end of the "Haus und Garten" row. It SHALL NOT float over page content. Tapping it SHALL open a
menu with the entries "Personen" (the Personen page), "Audio" (the audio page with Music
Assistant), "Kameras" (the camera management popup), "Migrationen" (the migrations popup),
"System" (the System popup) and "Klassische Ansicht" (the classic start page), in this order, each
at least 48 px high with an icon and a text. Tapping an entry SHALL open its page, or its popup
over the page that is open (capability `kiosk-popups`); tapping outside SHALL close the menu
without anything else happening. Outside the kiosk frame there SHALL be no settings button.

#### Scenario: Menu from a sub page
- **WHEN** the user taps the settings button in the header of the plan page
- **THEN** a menu with "Personen", "Audio", "Kameras", "Migrationen", "System" and "Klassische Ansicht" opens

#### Scenario: Open the Personen page
- **WHEN** the user taps "Personen" in the menu
- **THEN** the Personen page opens

#### Scenario: Open the audio page
- **WHEN** the user taps "Audio" in the menu
- **THEN** the audio page with Music Assistant opens

#### Scenario: Open the migrations overview
- **WHEN** the user taps "Migrationen" in the menu on the plan page
- **THEN** the migrations overview opens in a popup over the plan page

#### Scenario: Open System
- **WHEN** the user taps "System" in the menu
- **THEN** the System popup opens over the page that is open

#### Scenario: Leave the kiosk
- **WHEN** the user taps "Klassische Ansicht"
- **THEN** the classic start page opens in the classic frame

#### Scenario: Close without choosing
- **WHEN** the menu is open and the user taps beside it
- **THEN** the menu closes and the page stays as it is

#### Scenario: Name for assistive technology
- **WHEN** the settings button is read by a screen reader
- **THEN** it is announced as "Einstellungen"

### Requirement: Debug mode

The app SHALL have a debug mode per device that shows what is still in development; today these
are the overview's navigation tiles "Präsenz" and "Kamera" and the plan's tool "Präsenz". It SHALL be switched by the address
only: opening any page with `?debug=1` SHALL turn it on, with `?debug=0` SHALL turn it off. The
choice SHALL be remembered on the device and SHALL survive a reload, a restart of the browser and
a reload by connection recovery, until it is switched the other way. Without a remembered choice
the debug mode SHALL be off. There SHALL be no control for it in the UI. The pages themselves
SHALL stay reachable by their address in either mode.

#### Scenario: Turn on
- **WHEN** the overview is opened as `/app/kioskoverview?debug=1`
- **THEN** the tiles "Präsenz" and "Kamera" are shown

#### Scenario: Remembered
- **WHEN** the debug mode was turned on and the overview is later opened without `debug` in the address
- **THEN** the tiles "Präsenz" and "Kamera" are still shown

#### Scenario: Turn off
- **WHEN** any page is opened with `?debug=0`
- **THEN** the overview shows neither "Präsenz" nor "Kamera" from then on

#### Scenario: New device
- **WHEN** the overview is opened on a device that never had `debug` in the address
- **THEN** the debug mode is off

#### Scenario: Page by address
- **WHEN** the debug mode is off and `/app/kioskpresence` is opened by its address
- **THEN** the plan page is shown with the tool Präsenz
