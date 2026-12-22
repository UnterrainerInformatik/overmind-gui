## MODIFIED Requirements

### Requirement: Heat pump card content

The card SHALL show a heat pump icon, the operating program (heating + hot water, or hot water only), the room temperature with one decimal and the room set temperature, and the ventilation level (0–4) when the state carries it. While the write brake is engaged the card SHALL be shown in the plan's error style with a lock symbol. While the bridge reports its last cycle as failed, or the appliance is offline by the appliance-offline-threshold rule (by default `lastTimeOnline` older than the 2-minute threshold for mains-powered devices; `offlineAfterSeconds` overrides it, `0` meaning never offline), the card SHALL be shown in the error style. A card in the error style SHALL name its reason: the lock symbol for the brake, "Brücke gestört" for the bridge, "offline seit" with the time of the last heartbeat for an offline appliance. A value missing from the state SHALL be shown as "–" and SHALL NOT throw.

#### Scenario: Normal operation
- **WHEN** the state shows `operatingProgram` "heating", `tempInsideCurrent` 24.6, `tempInsideTargetNormal` 24 and `ventilationLevel` 2
- **THEN** the card SHALL show heating, "24,6 → 24,0 °C" and level 2

#### Scenario: Brake engaged
- **WHEN** the state shows `writeBrake.engaged` true
- **THEN** the card SHALL be shown in the error style with a lock symbol

#### Scenario: Heartbeat missed
- **WHEN** the heat pump has no `offlineAfterSeconds` and its `lastTimeOnline` is 3 minutes old
- **THEN** the card SHALL be shown in the error style and SHALL say since when it is offline

#### Scenario: Own offline threshold
- **WHEN** the heat pump has `offlineAfterSeconds` 900 and its `lastTimeOnline` is 3 minutes old
- **THEN** the card SHALL NOT be shown in the error style for staleness

#### Scenario: Bridge failure
- **WHEN** the state shows `bridgeOk` false
- **THEN** the card SHALL be shown in the error style and SHALL name the bridge as the reason
