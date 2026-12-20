# list-states Specification

## Purpose
Makes every list of the GUI say what state its data is in: still loading, nothing there, failed
with a reason and a way to try again, or shown from an earlier load with its time.

## Requirements

### Requirement: Loading is shown in place

While a list loads for the first time, it SHALL show placeholder rows or tiles where its content
will stand, and SHALL be marked as busy for assistive technology. Loading SHALL NOT block the app:
no dialog or layer SHALL cover the page while data loads, and navigation, the settings menu and
the audio bar SHALL stay usable. With reduced motion requested, the placeholders SHALL NOT be
animated. A refresh of a list that already shows content SHALL NOT replace the content by
placeholders.

#### Scenario: Device list while loading
- **WHEN** the device list is opened and the server has not answered yet
- **THEN** placeholder rows are shown in the list's place and the navigation can be used

#### Scenario: Popup while loading
- **WHEN** the radio popup is opened and the stations have not arrived yet
- **THEN** placeholder tiles are shown in the popup and its X closes it

#### Scenario: Refresh with content
- **WHEN** the plans list refreshes while its rows are shown
- **THEN** the rows stay on screen and no placeholder appears

#### Scenario: Reduced motion
- **WHEN** the device asks for reduced motion and a list loads
- **THEN** the placeholders are shown without animation

### Requirement: Empty state

A list without entries SHALL say so in a sentence in the app's language instead of showing
nothing. A list that is empty only because of a search or a filter SHALL say that nothing matches
and SHALL offer one control that clears search and filters.

#### Scenario: No entries
- **WHEN** the plans list has loaded and the server returned no plan
- **THEN** a sentence says that there are no plans

#### Scenario: Nothing matches
- **WHEN** the device list is searched for a text no device matches
- **THEN** "Kein Treffer" is shown with a control that clears the search, and using it shows all devices again

### Requirement: Error state with reason and retry

A list whose first load failed SHALL show an error state in its place that names what could not be
loaded and why: that the server does not answer, that there is no connection to the server, or
that the server reports an error, with the status number and the server's message when it sent
one. The error state SHALL have a control "Erneut versuchen" that loads the list again; while that
load runs the list SHALL show its loading state. The error state SHALL NOT be told by colour
alone. A call that was cancelled because the app restarted its connections SHALL NOT be shown as
an error.

#### Scenario: Server does not answer
- **WHEN** the events list is opened and the server does not answer within the time limit
- **THEN** the list's place shows "Ereignisse konnten nicht geladen werden", the reason that the server does not answer, and "Erneut versuchen"

#### Scenario: Server error
- **WHEN** loading the cameras fails with status 500
- **THEN** the error state names the server error with the number 500

#### Scenario: Retry succeeds
- **WHEN** the user taps "Erneut versuchen" and the load succeeds
- **THEN** the error state is replaced by the list

#### Scenario: Retry fails again
- **WHEN** the user taps "Erneut versuchen" and the load fails again
- **THEN** the error state is shown again with the reason of the new failure

#### Scenario: Error in a popup
- **WHEN** the queue popup cannot load the queue
- **THEN** the popup shows the reason and "Erneut versuchen" in the queue's place

#### Scenario: Cancelled call
- **WHEN** a list's load is cancelled because connection recovery restarts the connections
- **THEN** no error state is shown for that load

### Requirement: Out-of-date content keeps standing with its time

When refreshing a list fails while it shows content from an earlier load, the content SHALL stay
on screen, and a line above it SHALL say from when it is ("Stand 08:50"; with the date when it is
not from today), why the refresh failed, and offer "Erneut versuchen". The line SHALL go with the
next successful load. A list that refreshes more often than every 5 seconds SHALL show the line
only after two failed refreshes in a row.

#### Scenario: Refresh fails
- **WHEN** the migrations overview shows content loaded at 08:50 and its next refreshes fail
- **THEN** the content stays and a line says "Stand 08:50" with the reason and "Erneut versuchen"

#### Scenario: Refresh works again
- **WHEN** a later refresh succeeds
- **THEN** the line is gone and the content is current

#### Scenario: Content from another day
- **WHEN** the content was loaded yesterday at 23:10
- **THEN** the line shows the date and 23:10

#### Scenario: One missed poll
- **WHEN** one refresh of the plans list fails and the next one succeeds
- **THEN** no line is shown

### Requirement: Wording and colour follow the age of a value

A value with a time of measurement or check SHALL NOT be presented as current and good when it is
old. A check that reported "reachable" within the last 24 hours SHALL read as reachable, in the ok
colour with its symbol; an older one SHALL read as an old check with its date, in neutral colour
with its own symbol; a failed check SHALL read as not reachable with its time and reason, in the
error text colour with its symbol; a missing check SHALL read as not checked yet.

#### Scenario: Fresh check
- **WHEN** a camera was last checked reachable two hours ago
- **THEN** its entry says that it is reachable, with the time of the check, in the ok colour

#### Scenario: Old check
- **WHEN** a camera was last checked reachable on 04.09.2026 and today is 20.12.2026
- **THEN** its entry says "Zuletzt geprüft 04.09.2026" and that it was reachable then, not in green

#### Scenario: Failed check
- **WHEN** a node's last check failed
- **THEN** its entry says that it is not reachable, with time and reason, in the error text colour

#### Scenario: Never checked
- **WHEN** a camera has no check yet
- **THEN** its entry says "Noch nicht geprüft"
