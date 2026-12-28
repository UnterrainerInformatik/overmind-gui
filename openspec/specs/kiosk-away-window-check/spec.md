# kiosk-away-window-check Specification

## Purpose
Tells whoever leaves the house, on every kiosk page, which windows and doors are still open or
tilted once the house is set to "Weg" or "Urlaub".

## Requirements

### Requirement: Window check when the house is set to away

While kiosk mode is active and the house is empty, set to "Weg" or to "Urlaub", the app SHALL check every
enabled door and window contact except the entrance door. If at least one is open or tilted, the
info bar SHALL show a red, blinking, confirmable message within 5 s of the house being set to away.
This SHALL work on every kiosk page and no matter whether away was set on the kiosk or with the
switch at the entrance. In this specification "away" means either mode. A contact without an open/closed value SHALL NOT raise the message and SHALL
NOT cause an error. If nothing is open or tilted, no message SHALL be shown.

#### Scenario: One window tilted
- **WHEN** the house is set to away and only the bathroom window is tilted
- **THEN** the info bar SHALL be red, blink and show "Fenster Bad ist gekippt"

#### Scenario: All closed
- **WHEN** the house is set to away and every checked contact is closed
- **THEN** no window message SHALL be shown

#### Scenario: Only the entrance door is open
- **WHEN** the house is set to away while only the entrance door is open
- **THEN** no window message SHALL be shown

#### Scenario: Terrace door open
- **WHEN** the house is set to away while the terrace door is open
- **THEN** the message SHALL name the terrace door

#### Scenario: Switch at the entrance
- **WHEN** away is set with the physical switch while the kiosk shows the audio page and a window is open
- **THEN** the message SHALL appear on the audio page

#### Scenario: House not away
- **WHEN** a window is open and the house is not set to away
- **THEN** no window message SHALL be shown

#### Scenario: Vacation
- **WHEN** "Urlaub" is switched on while the terrace door is open
- **THEN** the message SHALL name the terrace door

### Requirement: Message names every open and tilted contact

The message SHALL name every open or tilted contact and say for each whether it is open or tilted,
open ones first, in the selected language. Tapping the message outside the confirm button SHALL open
the window contacts page.

#### Scenario: Open and tilted windows
- **WHEN** the house is away, the kitchen window is tilted and the terrace door is open
- **THEN** the message SHALL name the terrace door as open and then the kitchen window as tilted

#### Scenario: Tap
- **WHEN** the user taps the message text on the overview
- **THEN** the window contacts page SHALL open and the message SHALL still be shown

### Requirement: Message follows the windows

While the house is away, the message SHALL follow the contacts without a reload. It SHALL end when
no checked contact is open or tilted any more, or when away ends. A failed request or a lost
connection SHALL NOT end it.

#### Scenario: One of two windows closed
- **WHEN** two windows are named and one is closed
- **THEN** the message SHALL name only the other one

#### Scenario: Last window closed
- **WHEN** the last named window is closed
- **THEN** the message SHALL disappear without being confirmed

#### Scenario: Back home
- **WHEN** away is ended while the message is shown
- **THEN** the message SHALL disappear

### Requirement: Confirmed window message stays away

After confirmation the message SHALL NOT return for the same contacts in the same state while the
house stays away, also not after a page reload. It SHALL return if another contact is opened or
tilted, or if a confirmed one changes between open and tilted or is opened again after closing.
Every time the house becomes empty anew it SHALL check
anew; switching the second mode while the other one stays on SHALL NOT count as such.

#### Scenario: Reload after confirming
- **WHEN** the message was confirmed, the house is still away and the page reloads
- **THEN** the message SHALL NOT be shown

#### Scenario: Window opened during absence
- **WHEN** the message was confirmed and another window is opened while the house is away
- **THEN** the message SHALL be shown again and name that window

#### Scenario: Next time away
- **WHEN** the message was confirmed, away ends and is set again with the same window open
- **THEN** the message SHALL be shown again

#### Scenario: Second mode
- **WHEN** the message was confirmed in the mode "Weg" and "Urlaub" is switched on as well
- **THEN** the message SHALL NOT return
