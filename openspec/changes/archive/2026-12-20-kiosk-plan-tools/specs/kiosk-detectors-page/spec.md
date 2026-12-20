## MODIFIED Requirements

### Requirement: Page name "Melder"

The plan tool that shows motion sensors and water sensors, and its navigation tile on the kiosk overview, SHALL read "Melder" in German and "Detectors" in English. The address `/app/kioskmovement` SHALL keep opening it (see `kiosk-plan-tools`). The name of the appliance type `MOTION_SENSOR` SHALL stay "Bewegungsmelder" / "Motion-Sensor".

#### Scenario: Link on the overview
- **WHEN** the kiosk overview is shown in German
- **THEN** the navigation tile that opens the detectors SHALL read "Melder"

#### Scenario: Tool name
- **WHEN** the plan page is shown in German
- **THEN** the tool for motion and water sensors SHALL read "Melder"
