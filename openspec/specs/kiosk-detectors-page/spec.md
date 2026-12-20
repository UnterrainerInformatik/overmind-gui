# kiosk-detectors-page Specification

## Purpose
Shows the house's motion sensors and water sensors together on one kiosk floor plan, the page "Melder", so that the user sees which detector has triggered and where.

## Requirements

### Requirement: Page name "Melder"

The plan tool that shows motion sensors and water sensors, and its navigation tile on the kiosk overview, SHALL read "Melder" in German and "Detectors" in English. The address `/app/kioskmovement` SHALL keep opening it (see `kiosk-plan-tools`). The name of the appliance type `MOTION_SENSOR` SHALL stay "Bewegungsmelder" / "Motion-Sensor".

#### Scenario: Link on the overview
- **WHEN** the kiosk overview is shown in German
- **THEN** the navigation tile that opens the detectors SHALL read "Melder"

#### Scenario: Tool name
- **WHEN** the plan page is shown in German
- **THEN** the tool for motion and water sensors SHALL read "Melder"

### Requirement: Water sensor on the plan

The "Melder" plan SHALL show every enabled water sensor (Shelly Flood class) that has a plan position as a card at that position, next to the motion sensors. The card SHALL show a water icon and the battery level in percent. Dry and wet SHALL differ clearly: a calm colour when dry, and pulsing red with the word for "wet" when wet. A missing battery level SHALL be shown as "–". A water sensor without a plan position SHALL NOT be drawn and SHALL NOT cause an error. The motion sensors SHALL look and behave as before.

#### Scenario: Sensor dry
- **WHEN** the sensor reports `flood` false and `batteryLevel` 0.97
- **THEN** its card SHALL show the calm colour and "97 %"

#### Scenario: Sensor wet
- **WHEN** the sensor changes to `flood` true while the page is open
- **THEN** its card SHALL turn red and show the word for "wet" without a reload

#### Scenario: Sensor without a position
- **WHEN** the sensor has no `iconPos`
- **THEN** no card SHALL be drawn for it and the motion sensors SHALL be shown as before

### Requirement: Old report of a water sensor

A dry water sensor whose last report is older than the plan's limit for battery devices (24 hours), or that has no flood value, SHALL be shown in the plan's error style. A wet water sensor SHALL be shown as wet however old its last report is.

#### Scenario: Silent dry sensor
- **WHEN** the last report was `flood` false, 30 hours ago
- **THEN** the sensor SHALL be drawn in the error style

#### Scenario: Silent wet sensor
- **WHEN** the last report was `flood` true, 30 hours ago
- **THEN** the sensor SHALL be drawn as wet

### Requirement: Water sensor detail dialog

Tapping the water sensor SHALL open the detail dialog titled with its name. The dialog SHALL show whether the sensor is wet or dry, the time of its last report, its battery level and its temperature, and SHALL follow live changes while open. It SHALL NOT send any command to the sensor.

#### Scenario: Open the dialog
- **WHEN** the user taps the water sensor while it reports `flood` false, battery 0.97 and 24.5 °C
- **THEN** the dialog SHALL show it as dry, with the time of the last report, 97 % and 24.5 °C

### Requirement: Water sensor on the appliances page

The appliances page SHALL show a water sensor with a readable type name in the selected language, a water icon, and different colours for dry, wet and no data.

#### Scenario: Type name
- **WHEN** the appliances page shows appliance 202 with type `FLOOD_SENSOR` in German
- **THEN** its type SHALL read "Wassersensor"
