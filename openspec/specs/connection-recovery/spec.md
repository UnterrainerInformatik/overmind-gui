# connection-recovery Specification

## Purpose

Keeps the page usable after an update of the overmind server or of the GUI: it detects that it no longer reaches the server or can no longer load its page files, and recovers on its own step by step (restart the REST client, reload the page, show a hint) instead of silently ignoring taps until someone reloads it by hand.

## Requirements

### Requirement: Stall detection

The page SHALL treat itself as stuck when any of these happens:
- a REST call to the overmind server gets no answer within its time limit (10 s by default)
- a REST call fails without any answer from the server (network error)
- a page file that is loaded on demand cannot be loaded

An answer from the server with an HTTP error status (4xx or 5xx) SHALL NOT count as stuck.

Calls that take long on purpose (camera test, node test, stream probe, appliance reload) SHALL have a time limit of 60 s instead.

#### Scenario: Call without answer
- **GIVEN** the server accepts the connection but does not answer
- **WHEN** the user taps a light and the `/execute` call has no answer after 10 s
- **THEN** the page SHALL start the recovery

#### Scenario: Server refuses a write
- **WHEN** a call answers with status 500
- **THEN** the page SHALL NOT start the recovery
- **AND** the call SHALL fail as before

#### Scenario: Long camera test
- **WHEN** a camera test takes 30 s and then answers
- **THEN** the page SHALL NOT start the recovery

#### Scenario: Background call stalls
- **WHEN** a call the page makes on its own (for example the audio state poll) has no answer after 10 s
- **THEN** the page SHALL start the recovery even though no one tapped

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

### Requirement: Step 2 – reload the page

If the server does not answer after step 1, the page SHALL reload itself (see "No reload while the page itself cannot be loaded").

If a page file cannot be loaded, the page SHALL skip step 1 and reload itself right away, at the address of the page the user wanted to open.

#### Scenario: Restart does not help
- **GIVEN** the REST client was restarted
- **WHEN** `/health` has no answer within 5 s
- **THEN** the page SHALL reload

#### Scenario: GUI was updated
- **GIVEN** a new GUI version was deployed while the tablet showed the overview
- **WHEN** the user taps the button for the lights page and its page file cannot be loaded
- **THEN** the page SHALL reload at the address of the lights page

### Requirement: No reload while the page itself cannot be loaded

Before every automatic reload the page SHALL check that the server of the GUI delivers the entry page (time limit 5 s).
If it does not, the page SHALL NOT reload but SHALL stay as it is and show the hint. It SHALL check again every 5 s and
SHALL do the reload when the entry page can be loaded and, unless a page file was missing, `/health` answers. On a page
that had its content, a REST call that succeeds before that SHALL cancel the reload.

If a script or style sheet named in the entry page cannot be loaded, so that the app does not start, the entry page SHALL
reload itself as soon as it can be loaded again, checked every 5 s.

#### Scenario: Whole server restarts
- **GIVEN** the overview is open on a wall panel
- **WHEN** the machine with the overmind server and the GUI restarts
- **THEN** the page SHALL stay on screen with the hint instead of the browser's error page
- **AND** it SHALL work again without a tap when both answer

#### Scenario: Server goes away while the page loads
- **WHEN** the entry page was loaded but its scripts get no answer or an error
- **THEN** the page SHALL reload when the entry page can be loaded again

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
- **THEN** the page SHALL reload, or, while the entry page cannot be loaded, as soon as it can be loaded again

#### Scenario: Next stall much later
- **GIVEN** the last automatic reload was 20 minutes ago
- **WHEN** a call stalls and step 1 does not help
- **THEN** the page SHALL reload again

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
