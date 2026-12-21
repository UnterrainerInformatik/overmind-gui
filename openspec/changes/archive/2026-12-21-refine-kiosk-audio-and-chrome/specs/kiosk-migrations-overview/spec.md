## MODIFIED Requirements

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

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Overview fills the kiosk screen with equal columns

**Reason**: The three equal columns showed one lonely "0" each when a migration was done and gave the finished devices the same room as the ones that need attention.
**Migration**: Replaced by "Expanded migration shows what needs attention"; scrolling is covered by "Node list scrolls inside the popup".

### Requirement: Per-node retry count is visible at a glance

**Reason**: The requirement described chips inside table columns, which no longer exist.
**Migration**: Replaced by "Retry count in the node row", with the same content for rows.

### Requirement: Node lists remain reachable by scroll when they overflow

**Reason**: There is one list per migration instead of three columns.
**Migration**: Replaced by "Node list scrolls inside the popup".

### Requirement: Bulk retry action sits in the error column heading

**Reason**: There is no error column any more.
**Migration**: Replaced by "Bulk retry stands at the heading of the failures".

### Requirement: Pointer hover highlights the individual node chip

**Reason**: Nodes are rows of one list, not chips in a table.
**Migration**: Replaced by "Pointer hover highlights one node row".
