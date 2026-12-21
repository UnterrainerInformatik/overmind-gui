# kiosk-migrations-overview Specification

## Purpose
Gives operators a kiosk-reachable view of every fleet-wide backend "migration" (field-reconciliation target, e.g. the DNS-nameserver rollout) so they can see progress and spot stuck/errored nodes without SSHing into the backend.

## Requirements

### Requirement: Gear button reachable from any kiosk view

On every kiosk page the Migrations Overview SHALL be reachable through the kiosk settings button
(see `kiosk-frame`, "Settings button and menu"): the settings menu SHALL have an entry
"Migrationen" that opens the Migrations Overview as a popup over the page that is open (capability
`kiosk-popups`). There SHALL be no separate button for the migrations, and outside the kiosk frame
no such entry.

#### Scenario: Button present on any kiosk view
- **WHEN** the settings menu is opened on any kiosk view (overview, plan, camera, Personen, …)
- **THEN** it holds the entry "Migrationen"

#### Scenario: Button absent outside kiosk mode
- **WHEN** a classic page is open
- **THEN** no settings button and no migrations entry are rendered

#### Scenario: Tapping the button opens the overview
- **WHEN** the operator taps "Migrationen" in the settings menu
- **THEN** the Migrations Overview opens in a popup, and closing it shows the page the operator was on

### Requirement: Overview lists every active migration

The Migrations Overview page SHALL render one expansion panel per active backend migration. Each panel's header SHALL identify the migration by name/type (e.g. "DNS nameserver → 10.10.196.3") and SHALL show the count of nodes still pending, the count of nodes completed and the count of nodes in error, each with its symbol and its word ("0 ausstehend", "99 fertig", "0 Fehler"), so a collapsed migration remains scannable and no number stands without its meaning. Expanding a panel SHALL reveal that migration's detail view (requirement "Expanded migration shows what needs attention"). The panels SHALL behave as an accordion: expanding one panel SHALL collapse any other. All panel headers SHALL be visible on screen at the same time for any realistic number of concurrent migrations, so the operator can see that more than one migration exists without scrolling.

#### Scenario: Multiple active migrations
- **WHEN** the backend reports more than one active migration
- **THEN** the page renders a separate expansion panel for each, every panel header showing that migration's name/type and its pending/done/error counts with their words, with all headers visible at once

#### Scenario: Expanding a migration
- **WHEN** the operator taps a collapsed migration's panel header
- **THEN** that panel expands to show the migration's failed and pending nodes and the folded finished nodes, and any previously expanded panel collapses

#### Scenario: Single active migration starts expanded
- **WHEN** the backend reports exactly one active migration
- **THEN** that migration's panel is expanded without requiring a tap

#### Scenario: No active migrations
- **WHEN** the backend reports zero active migrations
- **THEN** the page shows an explicit empty state instead of a blank area

#### Scenario: Counts carry their word

- **WHEN** a migration has 0 pending, 99 done and 0 failed nodes
- **THEN** its header reads "0 ausstehend", "99 fertig" and "0 Fehler", each with a symbol

### Requirement: Error nodes are individually identifiable per migration

For a migration with one or more nodes in error, the operator SHALL be able to see which specific nodes are in error (by name), not just the error count.

#### Scenario: Migration with errors
- **WHEN** a migration entry has an error count greater than zero
- **THEN** the operator can view the list of the specific nodes currently in error for that migration

#### Scenario: Migration with no errors
- **WHEN** a migration entry has an error count of zero
- **THEN** no error-node list is shown (or it is shown empty) for that migration

### Requirement: Overview refreshes automatically while open

While the Migrations Overview page is open, the system SHALL periodically re-fetch migration status so that counts and error nodes reflect ongoing backend progress without requiring a manual page reload.

#### Scenario: Counts update without manual reload
- **GIVEN** the Migrations Overview page is open and a migration's pending count decreases on the backend
- **WHEN** the next automatic refresh occurs
- **THEN** the displayed pending/done counts for that migration update to match, without the operator reloading the page

#### Scenario: Refresh stops when the page is left
- **WHEN** the operator navigates away from the Migrations Overview page
- **THEN** no further automatic refreshes are performed for that page instance

### Requirement: Data-fetch failures are shown, not hidden

If the first status load fails (e.g. the backend is unreachable), the Migrations Overview SHALL
show the error state of `list-states` with the reason and "Erneut versuchen" rather than a blank
screen. If a refresh fails while migrations are shown, they SHALL stay on screen with the time
they are from ("Stand 08:50") and the reason. In both cases the overview SHALL continue attempting
the scheduled refreshes.

#### Scenario: Backend unreachable
- **WHEN** the first status request fails
- **THEN** the overview shows an error state with the reason and "Erneut versuchen"

#### Scenario: Refresh fails with content
- **WHEN** migrations are shown and the following refreshes fail
- **THEN** the migrations stay on screen with "Stand" and the time of the last successful load

#### Scenario: Recovery
- **WHEN** a subsequent scheduled refresh succeeds after a prior failure
- **THEN** the error indication is cleared and current data is shown

### Requirement: Non-interference with existing kiosk panels

The gear button and the Migrations Overview page SHALL NOT alter the behavior or layout of existing kiosk panels. The overview is reached only by an explicit tap on the gear button; it SHALL NOT be shown automatically.

#### Scenario: Existing kiosk panels unaffected
- **WHEN** the gear button is added to a kiosk view
- **THEN** all other panels on that view continue to render and behave exactly as before

#### Scenario: No automatic navigation
- **WHEN** a kiosk view is loaded or refreshed
- **THEN** the Migrations Overview page is not opened automatically

### Requirement: Node detail dialog shows appliance information

The node detail dialog SHALL be reachable by tapping a node row of any state (pending, done, error). Under its title, the dialog SHALL show an information section for the node's appliance listing: the appliance ID, its IP address, its MAC address, the last time it was online, and whether it is currently online. For an appliance the backend reports as battery-driven, the section SHALL additionally show the appliance's battery charge level as a percentage. The level SHALL NOT carry a time of its own: the last-time-online line already in the section is the time through which the level is valid — a device that makes contact without posting a new battery level is thereby stating that the stored level still stands — and repeating that same value on the battery line would show one timestamp twice. For a node in the done column, the section SHALL additionally show the time at which the migration was carried out for that node. Every time shown in the dialog SHALL be rendered in the same localized date-and-time format the dialog already uses for the last-time-online line; times SHALL NOT be rendered in ISO-8601.

Each field SHALL be shown as a labeled line; a field whose value is not available from the backend SHALL be omitted rather than rendered empty or as a placeholder. An appliance that is not battery-driven SHALL show no battery line at all, as opposed to an empty or zero one. An appliance the backend reports as battery-driven but for which no charge level is available SHALL likewise show no battery line, rather than a line with an empty or zero level.

The appliance information SHALL be loaded when the dialog opens; while loading, the dialog SHALL indicate that it is loading, and if the load fails, the dialog SHALL show a visible failure indication for the info section while the rest of the dialog stays usable.

#### Scenario: Opening a done node's dialog

- **WHEN** the operator taps the row of a done node
- **THEN** the node detail dialog opens showing the appliance information section and the time the migration was carried out for that node, without a retry action and without a failure-reason section

#### Scenario: Appliance info in a pending or error node's dialog

- **WHEN** the operator taps the row of a pending or failed node
- **THEN** the dialog shows the appliance information section in addition to the existing attempt count, failure reasons and retry action

#### Scenario: Battery-driven appliance

- **WHEN** the dialog is opened for a node whose appliance the backend reports as battery-driven and for which a charge level is available
- **THEN** the information section shows that charge level as a percentage

#### Scenario: The battery line carries no time of its own

- **WHEN** the dialog shows a battery charge level
- **THEN** no timestamp is rendered on the battery line, the last-time-online line in the same section being the time through which that level is valid

#### Scenario: Battery-driven appliance with no charge level

- **WHEN** the dialog is opened for a battery-driven appliance whose stored state holds no battery reading
- **THEN** no battery line is shown, rather than a line with an empty or zero level

#### Scenario: Mains-powered appliance

- **WHEN** the dialog is opened for a node whose appliance the backend does not report as battery-driven
- **THEN** no battery line is shown at all

#### Scenario: Done node whose migration time is unknown

- **WHEN** a done node predates the recording of migration times and the backend supplies none for it
- **THEN** the dialog omits the migration-time line and still shows the rest of the information section

#### Scenario: Field not available

- **WHEN** the backend provides no value for one of the info fields (e.g. no MAC address) for the selected appliance
- **THEN** that line is omitted from the info section and the remaining fields are still shown

#### Scenario: Appliance info fails to load

- **WHEN** fetching the appliance details fails after the dialog opened
- **THEN** the dialog shows a failure indication in place of the info section, and the dialog's other content and actions still work

### Requirement: The information block is visually separated from the failure-reason list

The node detail dialog SHALL group all of the node's facts — the appliance information, the battery line, the migration time and the node's attempt count — into a single information block directly under the dialog title, and SHALL draw a visual separator between that block and the list of failure reasons below it. The attempt count SHALL sit inside the information block rather than below the separator, because it describes the node rather than any one failure. When a node has no failure-reason list at all (a done node), no separator SHALL be drawn, so the dialog does not end on a rule with nothing after it.

The attempt count SHALL be shown for a node in any of the three columns, the done column included: how many attempts a migration consumed before it converged is a fact about that node, and the count the backend reports for a done node includes the attempt that succeeded — a node that converged on its first try reports one. A done node for which the backend reports no count SHALL omit the line, as any other node with no count does, rather than show a zero or a placeholder.

#### Scenario: Error node's dialog

- **WHEN** the operator opens the dialog for a node with one or more recorded failure reasons
- **THEN** the appliance information, battery line and attempt count appear as one block under the title, a visual separator follows, and the failure reasons appear below that separator

#### Scenario: Attempt count sits above the separator

- **WHEN** a dialog shows both an attempt count and a failure-reason list
- **THEN** the attempt count is rendered above the separator, together with the appliance information

#### Scenario: Done node's attempt count is shown

- **WHEN** the operator opens the dialog for a done node whose attempt count the backend reports
- **THEN** the information block shows that count, alongside the migration time

#### Scenario: Done node whose attempt count is unknown

- **WHEN** the operator opens the dialog for a done node that converged before attempt counts were recorded, so the backend reports none
- **THEN** no attempt-count line is shown, and the rest of the information block still renders

#### Scenario: Done node's dialog has no dangling separator

- **WHEN** the operator opens the dialog for a done node, which has no failure-reason list
- **THEN** no separator is drawn

#### Scenario: Node with no recorded failure reasons

- **WHEN** the operator opens the dialog for a pending or error node that has recorded no failure reason yet
- **THEN** the separator is drawn and the existing "no failure reasons available" text appears below it, in place of the list

### Requirement: Each failure reason is shown with the time it was recorded

For a node in the pending or error column, the dialog SHALL show, for each recorded failure reason the backend supplies a time for, the time at which that reason was recorded, so the failure history reads as a chronological record rather than an unordered set of strings. That time SHALL be rendered in the dialog's localized date-and-time format — not ISO-8601 — and SHALL include seconds, since a retry cycle can record several failures within one minute. A failure reason the backend supplies without a time SHALL still be shown, with its time omitted.

The dialog SHALL read that time regardless of how the backend attaches it to the reason: carried inside the reason's own entry, or supplied in a list positioned alongside the reasons, as the occurrence count already is. A time the backend supplies SHALL NOT go unshown because it arrived in one of those forms rather than the other. Where the backend supplies both a first and a most recent occurrence time for one reason, the dialog SHALL show the most recent one, because that is what says whether the node is still failing.

#### Scenario: Failure reasons carry their times

- **WHEN** the operator opens the dialog for an error node whose recorded failure reasons carry times
- **THEN** each reason is shown together with the time it was recorded, in the dialog's localized format and including seconds

#### Scenario: Times supplied alongside the reasons rather than inside them

- **WHEN** the backend supplies the reasons as plain text and their times in a separate list positioned alongside them
- **THEN** each reason is still shown with its own time, matched to that reason and not to another

#### Scenario: Distinguishing a long-stuck node from a fast retry burst

- **GIVEN** two error nodes, one whose failures were recorded seconds apart and one whose failures span two days
- **WHEN** the operator opens each node's dialog
- **THEN** the times shown make the difference apparent without consulting the server logs

#### Scenario: Failure reason without a time

- **WHEN** the backend supplies a recorded failure reason with no time (for example a reason recorded before times were kept)
- **THEN** that reason is still shown in full, with no time and no placeholder in its place

#### Scenario: Some reasons timed, some not

- **GIVEN** a node whose recorded reasons include one from before times were kept and one recorded since
- **WHEN** the operator opens its dialog
- **THEN** the newer reason is shown with its time and the older one without, each reason keeping its own text

#### Scenario: Times are never shown in ISO-8601

- **WHEN** any time is rendered anywhere in the node detail dialog
- **THEN** it uses the view's localized date-and-time format, not an ISO-8601 string

### Requirement: Retry count in the node row

For each node rendered in a migration's pending, done, or error list, the system SHALL display that node's retry/attempt count as part of the row itself, right-aligned within the row, without requiring the operator to open the node's detail dialog. Each node row SHALL span the full width of the list and SHALL be at least 56 px high. The node name and retry count SHALL be rendered in a text color that contrasts against the kiosk theme's background, so the row is legible and not reduced to its status icon. If a node's retry/attempt count is not available from the backend, the count SHALL be omitted for that row rather than shown as a placeholder or zero.

#### Scenario: Node with retries shows its count in the row

- **WHEN** a pending or error node with a known attempt count is rendered in its migration's list
- **THEN** the row spans the list's width and shows the node name and its retry count, with the retry count right-aligned before the row's trailing action

#### Scenario: Row text is legible

- **WHEN** any node row is rendered on the kiosk tablet
- **THEN** the node's name is readable next to its status icon, and the row's text is not rendered in a transparent or background-matching color

#### Scenario: Scanning a migration for nodes with high retry counts

- **WHEN** an operator views a migration entry with several pending or error nodes
- **THEN** the operator can identify which nodes have high retry counts by looking at the rows alone, without opening any node's detail dialog

#### Scenario: Node with no retry-count data

- **WHEN** a node's retry/attempt count is not present in the backend response
- **THEN** the node's row is still rendered with the node's name, and no retry-count value is shown for that row

### Requirement: Node list scrolls inside the popup

When an expanded migration's node list is taller than the space available in the popup, the system SHALL allow the operator to scroll to reach nodes below the fold, including via touch input on a tablet, and SHALL show a scrollbar at the right edge of the scrollable area, in a color that is visible against the kiosk theme. The popup's head and the panel headers SHALL stay visible while the list scrolls. The node rows SHALL keep their width when the list starts to scroll.

#### Scenario: Long node list on a tablet

- **GIVEN** the Migrations Overview is open on a tablet and a migration's node list is taller than the available space
- **WHEN** the operator performs a touch scroll gesture over the node list
- **THEN** the list scrolls and previously out-of-view nodes become reachable

#### Scenario: Scrollbar hidden when content fits

- **WHEN** a migration's node list content does not exceed the available space
- **THEN** no scrollbar thumb is shown for that list

#### Scenario: Finished nodes unfolded

- **WHEN** the operator unfolds 99 finished nodes at 1024x600
- **THEN** the list scrolls to the last of them, the popup's head stays visible and the page behind does not scroll

#### Scenario: Row width does not change when the list starts scrolling

- **WHEN** the node list grows long enough to become scrollable
- **THEN** the node rows keep their width instead of shifting to make room for the scrollbar

### Requirement: Expanded migration shows what needs attention

An expanded migration SHALL show one list over the full width of the popup: first the nodes in
error under the heading "Fehler", then the pending nodes under the heading "Ausstehend", each node
as a row with its status symbol, its name and its retry count. A heading without nodes SHALL be
left out. A row of a node in error SHALL carry a button "Erneut versuchen", at least 44 px high,
that retries that node alone; the button SHALL be disabled until the server has answered and a
failure SHALL be shown as a short error message. A tap on the rest of a row SHALL open the node
detail dialog. When the migration has no node in error and none pending, the list SHALL instead
say "Alles erledigt" with a check symbol and "Nichts ausstehend, keine Fehler". The finished
nodes SHALL be folded behind one control below the list that names their number ("99 fertige
Geräte zeigen"), at least 48 px high, with its expanded state told to assistive technology; one
tap SHALL show them as rows of the same form, a second tap SHALL fold them again. Without
finished nodes the control SHALL be absent. An automatic refresh SHALL keep the fold as the
operator left it. At 390 px width the list SHALL have no sideways scrolling.

#### Scenario: Everything done
- **WHEN** a migration with 99 finished nodes and none pending or failed is expanded
- **THEN** it says "Alles erledigt" and "Nichts ausstehend, keine Fehler" and offers "99 fertige Geräte zeigen"
- **AND** no finished node is listed

#### Scenario: Show the finished ones
- **WHEN** the operator taps "99 fertige Geräte zeigen"
- **THEN** the 99 finished nodes are listed as rows, and they stay listed after the next automatic refresh

#### Scenario: Failures first
- **WHEN** a migration has two failed and five pending nodes
- **THEN** the two failed nodes stand under "Fehler" above the five under "Ausstehend", each row at least 56 px high

#### Scenario: Retry one node
- **WHEN** the operator taps "Erneut versuchen" on the row of a failed node
- **THEN** the retry for that node of that migration is sent, no dialog opens and the button is disabled until the answer

#### Scenario: Open the detail
- **WHEN** the operator taps the name of a failed node
- **THEN** the node detail dialog opens and no retry is sent

#### Scenario: Phone
- **WHEN** the popup is open at 390 x 844 px with failed nodes
- **THEN** names and retry buttons are fully inside the screen and nothing scrolls sideways

### Requirement: Bulk retry stands at the heading of the failures

The action that retries all errored nodes of a migration SHALL stand in the line of the heading
"Fehler" of that migration's list, so it reads as belonging to the failures. As that heading, it
SHALL be shown only while the migration has nodes in error.

#### Scenario: Placement
- **WHEN** an expanded migration has three failed nodes
- **THEN** its retry-all button stands in the line of the heading "Fehler"

#### Scenario: No errors to retry
- **WHEN** a migration's error count is zero
- **THEN** neither the heading "Fehler" nor the retry-all button is shown

### Requirement: Pointer hover highlights one node row

When the operator points at a node row with a pointing device, the system SHALL highlight that
row alone; the headings, the space between rows and the other rows SHALL keep their look. Rows of
every state open the detail dialog and SHALL therefore all get the highlight. After a tap on a
touch screen no row SHALL stay highlighted.

#### Scenario: Hovering a row
- **WHEN** the operator moves a pointing device over a pending, done or failed node row
- **THEN** that row's background changes and no other row and no heading changes

#### Scenario: Hovering a heading
- **WHEN** the operator moves a pointing device over the heading "Ausstehend"
- **THEN** no highlight is shown

#### Scenario: Touch leaves no highlight
- **GIVEN** the overview is displayed on the kiosk touch tablet
- **WHEN** the operator taps a node row and closes the detail dialog
- **THEN** no row remains highlighted
