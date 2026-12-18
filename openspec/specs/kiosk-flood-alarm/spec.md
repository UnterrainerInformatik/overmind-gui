# kiosk-flood-alarm Specification

## Purpose
Warns on every kiosk page, on every device, while a water sensor in the house reports water, so that a leak is noticed no matter which page is open.

## Requirements

### Requirement: Alarm bar while a water sensor is wet

While kiosk mode is active and at least one enabled appliance of type `FLOOD_SENSOR` reports water (`state.floods[0].flood` is true), the kiosk info bar SHALL show the water alarm on every route: red (severity error), pulsing, with a water icon, the word for a water alarm in the selected language, and the name of every wet sensor. Outside kiosk mode the alarm SHALL NOT be shown. A missing or unreadable flood value SHALL NOT raise an alarm and SHALL NOT cause an error.

#### Scenario: Sensor gets wet
- **WHEN** a kiosk page is open and the sensor "Wassersensor Keller Technikraum" changes from `flood` false to true
- **THEN** the info bar SHALL show the water alarm with that name within 5 s of the server sending the change, without a reload

#### Scenario: Page opened while the sensor is wet
- **WHEN** a kiosk page is loaded and the sensor already reports `flood` true
- **THEN** the info bar SHALL show the water alarm once the appliances are loaded

#### Scenario: Change of page during an alarm
- **WHEN** the water alarm is shown and the user opens another kiosk page, including the audio page
- **THEN** the water alarm SHALL stay visible

#### Scenario: Two wet sensors
- **WHEN** two water sensors report water
- **THEN** the bar SHALL show both names

#### Scenario: Disabled sensor
- **WHEN** a water sensor that is not enabled has `flood` true
- **THEN** no water alarm SHALL be shown for it

#### Scenario: No flood value
- **WHEN** a water sensor has no state or no `floods` entry
- **THEN** no water alarm SHALL be shown for it and the page SHALL work as before

### Requirement: Alarm ends only with a dry report

The alarm SHALL stay until the sensor reports `flood` false. It SHALL NOT end because the sensor's `lastTimeOnline` is old, because the live connection is lost, or because a reload of the appliances fails. The bar SHALL have no control to dismiss or acknowledge it.

#### Scenario: Sleeping sensor
- **WHEN** the last report was `flood` true and `lastTimeOnline` is 30 hours old
- **THEN** the alarm bar SHALL still be shown

#### Scenario: Sensor dry again
- **WHEN** the sensor reports `flood` false
- **THEN** the alarm bar SHALL disappear without a reload

#### Scenario: Connection lost during an alarm
- **WHEN** the alarm bar is shown and the live connection to the server drops
- **THEN** the alarm bar SHALL stay visible

### Requirement: Alarm survives a failed start and missed updates

If the appliances cannot be loaded, the app SHALL try again at least once a minute. While kiosk mode is active it SHALL also reload the water sensors at least once a minute, so that a missed live update or a newly added sensor takes effect without a page reload.

#### Scenario: Server not reachable at start
- **WHEN** the first load fails and the server answers again later, with the sensor wet
- **THEN** the alarm bar SHALL appear within about a minute of the server being back

#### Scenario: Live connection down, server reachable
- **WHEN** the live connection cannot be opened, the server still answers requests, and the sensor gets wet
- **THEN** the alarm bar SHALL appear within about a minute

#### Scenario: Page reload during an alarm
- **WHEN** the page is reloaded while the sensor is wet
- **THEN** the alarm bar SHALL appear again once the appliances are loaded

#### Scenario: Missed live update
- **WHEN** the sensor got wet and the live update did not arrive
- **THEN** the alarm bar SHALL appear within about a minute

### Requirement: Panel stays usable during an alarm

The water alarm SHALL use the same bar as every other info bar content, so it SHALL NOT change the bar's height or move the page content when it appears or ends, and it SHALL NOT cover page content or the audio bar. It SHALL stay visible above open dialogs. Tapping it SHALL open the "Melder" page. It SHALL be usable on tablet, mobile and PC widths, and a long text SHALL scroll inside the bar rather than make the page wider.

#### Scenario: Tap on the bar
- **WHEN** the user taps the water alarm on the overview
- **THEN** the "Melder" page SHALL open and the alarm SHALL still be shown

#### Scenario: Tap on the "Melder" page
- **WHEN** the user taps the water alarm while the "Melder" page is open
- **THEN** the page SHALL stay open without an error

#### Scenario: Content not covered
- **WHEN** the water alarm is shown on the overview at 1020 × 590 px
- **THEN** the top tiles SHALL be fully visible below the bar
- **AND** the last row of tiles SHALL be reachable

#### Scenario: Dialog open
- **WHEN** a dialog is open and the sensor gets wet
- **THEN** the water alarm SHALL be visible above the dialog's backdrop

#### Scenario: No alarm
- **WHEN** no water sensor is wet
- **THEN** the info bar SHALL show its idle content or another message, at the same height as during an alarm

#### Scenario: Alarm comes and goes
- **WHEN** the sensor gets wet and later dry again
- **THEN** the page content SHALL NOT move

### Requirement: Water alarm wins over every other message

While the water alarm is active, the info bar SHALL show it, whatever other messages are active. When it ends, the bar SHALL show the next active message or the idle content.

#### Scenario: Energy hint during an alarm
- **WHEN** a warning message is active and a sensor gets wet
- **THEN** the bar SHALL show the water alarm

#### Scenario: Alarm ends with another message active
- **WHEN** the water alarm ends while a success message is active
- **THEN** the bar SHALL show the success message
