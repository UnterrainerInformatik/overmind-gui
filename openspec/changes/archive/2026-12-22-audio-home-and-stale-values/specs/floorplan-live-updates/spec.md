## ADDED Requirements

### Requirement: Offline is judged by the clock

The Floorplan SHALL re-evaluate at least every 30 seconds whether each appliance it shows is offline by the appliance-offline-threshold rule, also while no update arrives. All appliances SHALL follow the same rule, so that one with a passed threshold is never shown as online only because updates are missing.

#### Scenario: No update arrives any more
- **WHEN** an air conditioner and the heat pump both pass their threshold and no update arrives
- **THEN** both SHALL be shown as offline within 30 seconds

#### Scenario: Heartbeats arrive
- **WHEN** the plan stays open for hours and heartbeats arrive
- **THEN** no appliance SHALL be shown as offline
