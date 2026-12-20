## MODIFIED Requirements

### Requirement: Cameras page reachable from the kiosk overview

The camera management ("Kameras") SHALL be reachable from the kiosk overview, and from every other
kiosk page, through the entry "Kameras" of the kiosk settings menu; the overview SHALL NOT show a
link tile for it. It SHALL open as a popup over the page that is open (capability `kiosk-popups`)
and SHALL be closed by the X of the popup's head, which shows that page again. Where another page
points to the camera management (the hint of the Personen, events and archive pages when no camera
is set up), following it SHALL open the same popup over that page.

#### Scenario: Opening the page
- **WHEN** the user opens the settings menu on the kiosk overview and selects "Kameras"
- **THEN** the camera management opens in a popup over the overview

#### Scenario: Going back
- **WHEN** the user taps the X of the camera management popup
- **THEN** the kiosk overview is shown again

#### Scenario: From the hint of the events page
- **WHEN** no camera is set up and the user follows "Kameras" on the events page
- **THEN** the camera management opens in a popup over the events page

### Requirement: List of camera connections

The page SHALL list every configured camera, in the configured order, showing per
camera its display name, its Frigate key, the node it lives on, whether it is
enabled, on which pages it is used, which of its streams serves live viewing,
detection and recording, its last-known reachability, and its provisioning state.
Raw stream URLs SHALL NOT be part of the list entry. The last-known reachability
SHALL be worded and coloured by its age as `list-states` requires ("Wording and
colour follow the age of a value"), for cameras and for nodes. While the list
loads, when it is empty and when loading fails it SHALL show the states of
`list-states`.

#### Scenario: Cameras are listed
- **WHEN** the page is open and cameras are configured
- **THEN** each camera is listed with name, Frigate key, node, enabled state, page
  usage, stream assignment, last-known reachability and provisioning state

#### Scenario: A camera with one stream
- **WHEN** a camera has only its main stream
- **THEN** the entry says so once instead of naming the same stream three times

#### Scenario: No cameras configured
- **WHEN** no cameras are configured
- **THEN** the page shows an empty state inviting the user to add one, instead of a
  blank list

#### Scenario: The server is unreachable
- **WHEN** loading the camera list fails
- **THEN** the page shows an error state with the reason and "Erneut versuchen"
  rather than an empty list

#### Scenario: A camera that is not provisioned
- **WHEN** a camera's provisioning state is pending or failed
- **THEN** the list marks it visibly and makes the reason readable

#### Scenario: Reachability checked long ago
- **WHEN** an enabled camera was last checked reachable three months ago
- **THEN** its entry names the date of that check and is not shown in green
