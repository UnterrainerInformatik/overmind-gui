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

If the server answers, the page SHALL count as recovered and SHALL show a short note that the connection was renewed and the last action should be repeated. The stalled action SHALL NOT be repeated automatically.

#### Scenario: Restart helps
- **GIVEN** a call has stalled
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

If the server does not answer after step 1, the page SHALL reload itself.

If a page file cannot be loaded, the page SHALL skip step 1 and reload itself right away, at the address of the page the user wanted to open.

#### Scenario: Restart does not help
- **GIVEN** the REST client was restarted
- **WHEN** `/health` has no answer within 5 s
- **THEN** the page SHALL reload

#### Scenario: GUI was updated
- **GIVEN** a new GUI version was deployed while the tablet showed the overview
- **WHEN** the user taps the button for the lights page and its page file cannot be loaded
- **THEN** the page SHALL reload at the address of the lights page

### Requirement: Step 3 – hint instead of a reload loop

The page SHALL reload itself automatically at most once within 5 minutes. If it is stuck again within 5 minutes after an automatic reload, it SHALL NOT reload but SHALL show a hint that the server cannot be reached, with a button that reloads the page.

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
