# appliance-offline-threshold Specification

## Purpose

Decides when the GUI shows an appliance as offline. The server can set a per-appliance hint `offlineAfterSeconds`; without it the GUI keeps its built-in thresholds.

## Requirements

### Requirement: Offline decision per appliance

The GUI SHALL decide whether an appliance is offline from its `lastTimeOnline` (a backend time: UTC without a suffix) and its optional top-level field `offlineAfterSeconds`, as delivered by `GET /setup/appliances` and `GET /setup/appliances/<id>`:

- `offlineAfterSeconds` is `0`: the appliance SHALL NOT be shown offline, whether `lastTimeOnline` is old, missing or in the future.
- `offlineAfterSeconds` is a positive whole number N: the appliance SHALL be shown offline when `lastTimeOnline` is missing or unreadable, or when it is more than N seconds away from now.
- `offlineAfterSeconds` is absent, `null`, negative, not a whole number or not a number: the GUI SHALL use its default threshold, 24 hours for a battery-driven appliance (`batteryDriven` truthy) and 2 minutes otherwise, and SHALL show the appliance offline when `lastTimeOnline` is missing, unreadable or further away from now than that threshold.

Every place that shows an appliance offline because of its `lastTimeOnline` SHALL follow this rule. A reason that does not depend on `lastTimeOnline` (such as an air conditioner reporting `online: false`, a heat pump bridge failure or brake, or a flood alarm) SHALL keep working as before.

#### Scenario: Field absent, mains appliance, current heartbeat
- **WHEN** an appliance has no `offlineAfterSeconds`, `batteryDriven` is false and `lastTimeOnline` is 30 seconds old
- **THEN** the appliance SHALL NOT be shown offline

#### Scenario: Field absent, mains appliance, heartbeat missed
- **WHEN** an appliance has no `offlineAfterSeconds`, `batteryDriven` is false and `lastTimeOnline` is 3 minutes old
- **THEN** the appliance SHALL be shown offline

#### Scenario: Field absent, battery appliance
- **WHEN** an appliance has no `offlineAfterSeconds`, `batteryDriven` is true and `lastTimeOnline` is 23 hours old
- **THEN** the appliance SHALL NOT be shown offline
- **AND** at 25 hours it SHALL be shown offline

#### Scenario: Never offline
- **WHEN** appliance 195 (Shelly BLU Door/Window) has `offlineAfterSeconds` 0 and `lastTimeOnline` is 40 days old
- **THEN** the appliance SHALL NOT be shown offline and its open/closed state SHALL be shown as usual

#### Scenario: Never offline without any lastTimeOnline
- **WHEN** an appliance has `offlineAfterSeconds` 0 and no `lastTimeOnline`
- **THEN** the appliance SHALL NOT be shown offline

#### Scenario: Own threshold
- **WHEN** an appliance has `offlineAfterSeconds` 7776000 (90 days) and `lastTimeOnline` is 40 days old
- **THEN** the appliance SHALL NOT be shown offline
- **AND** when `lastTimeOnline` is 91 days old it SHALL be shown offline

#### Scenario: Own threshold shorter than the default
- **WHEN** a battery-driven appliance has `offlineAfterSeconds` 3600 and `lastTimeOnline` is 2 hours old
- **THEN** the appliance SHALL be shown offline, although the 24-hour default would not

#### Scenario: Invalid value falls back to the default
- **WHEN** an appliance has `offlineAfterSeconds` -5, "abc" or 1.5
- **THEN** the GUI SHALL treat it as absent and use the default threshold, without an error

### Requirement: Source and lifetime of the hint

The GUI SHALL take `offlineAfterSeconds` from the appliance rows it already loads over REST and SHALL NOT need any extra request for it. It SHALL NOT expect the field over SSE transports. A live `lastTimeOnline` update SHALL be judged against the `offlineAfterSeconds` the appliance was loaded with.

#### Scenario: Live heartbeat on an appliance with its own threshold
- **WHEN** an appliance was loaded with `offlineAfterSeconds` 600 and a transport update brings a new `lastTimeOnline`
- **THEN** the offline decision SHALL use the new `lastTimeOnline` and the threshold of 600 seconds

#### Scenario: Server without the field
- **WHEN** the server does not deliver `offlineAfterSeconds` for any appliance
- **THEN** every appliance SHALL be shown online or offline exactly as before this change
