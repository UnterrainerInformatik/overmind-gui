## ADDED Requirements

### Requirement: Reload when the server is back

A page on which a REST call stalls before any REST call has succeeded since the page was loaded SHALL count as started
without the server. While such a page shows the hint, it SHALL ask `/health` every 5 s and SHALL reload itself when the
server answers, without a tap.

Two such reloads SHALL be at least 60 s apart; when the server answers sooner, the page SHALL reload when the 60 s are
over and the server still answers. The time SHALL survive the reload.

When the server already answers in step 1, such a page SHALL reload instead of showing the note, unless it reloaded for
this reason less than 5 minutes ago.

A page on which a REST call had succeeded before the outage SHALL NOT reload because the server is back.

#### Scenario: Reload fell into the outage
- **GIVEN** the page reloaded itself while the server was restarting, and the plan is empty and the hint is shown
- **WHEN** the server answers again
- **THEN** the page SHALL reload within 10 s
- **AND** the plan SHALL show its appliances with live values

#### Scenario: Server back during the check
- **GIVEN** the page was loaded during the outage and its first call has failed without an answer
- **WHEN** `/health` answers in step 1
- **THEN** the page SHALL reload

#### Scenario: Server goes away again
- **GIVEN** the page reloaded 20 s ago because the server was back, and the server is away again
- **WHEN** the server answers 10 s later
- **THEN** the page SHALL reload when 60 s have passed since the last such reload, not before

#### Scenario: One call always fails
- **GIVEN** the page reloaded for this reason 1 minute ago
- **WHEN** its first call gets no answer again although `/health` answers
- **THEN** the page SHALL show the note of step 1
- **AND** it SHALL NOT reload

#### Scenario: Page had its content
- **GIVEN** the plan was loaded before the outage and the hint is shown
- **WHEN** the server answers again
- **THEN** the hint SHALL disappear
- **AND** the page SHALL NOT reload

## MODIFIED Requirements

### Requirement: Step 1 – restart the REST client

On a stalled REST call the page SHALL first restart its REST client: it SHALL cancel every REST call still in flight, send every later call through a fresh client and reconnect the live connection (SSE). It SHALL then check whether the server answers (`/health`, time limit 5 s).

If the server answers, the page SHALL, unless it reloads as in "Reload when the server is back", count as recovered and SHALL show a short note that the connection was renewed and the last action should be repeated. The stalled action SHALL NOT be repeated automatically.

#### Scenario: Restart helps
- **GIVEN** a call has stalled on a page on which calls had succeeded before
- **WHEN** the page restarts the REST client and `/health` answers
- **THEN** the page SHALL NOT reload
- **AND** it SHALL show the note "connection renewed, please tap again"
- **AND** the stalled `/execute` SHALL NOT be sent again

#### Scenario: Calls in flight are cancelled
- **GIVEN** five calls are hanging
- **WHEN** the REST client is restarted
- **THEN** all five calls SHALL fail as cancelled
- **AND** a call made afterwards SHALL go through the fresh client

#### Scenario: Several stalls at once
- **WHEN** three calls stall at about the same time
- **THEN** the page SHALL run the recovery only once

### Requirement: Step 3 – hint instead of a reload loop

The page SHALL reload itself automatically at most once within 5 minutes; the reload of "Reload when the server is back" is not counted and not held back by this. If it is stuck again within 5 minutes after an automatic reload, it SHALL NOT reload but SHALL show a hint that the server cannot be reached, with a button that reloads the page.

The hint SHALL stay until a REST call succeeds again; then it SHALL disappear by itself. The 5 minutes SHALL survive the reload.

#### Scenario: Stuck again after the reload
- **GIVEN** the page reloaded itself automatically 2 minutes ago
- **WHEN** a call stalls again and step 1 does not help
- **THEN** the page SHALL show the hint
- **AND** it SHALL NOT reload

#### Scenario: Server back
- **GIVEN** the hint is shown
- **WHEN** a REST call succeeds
- **THEN** the hint SHALL disappear

#### Scenario: Reload by button
- **WHEN** the user taps "reload" in the hint
- **THEN** the page SHALL reload

#### Scenario: Next stall much later
- **GIVEN** the last automatic reload was 20 minutes ago
- **WHEN** a call stalls and step 1 does not help
- **THEN** the page SHALL reload again
