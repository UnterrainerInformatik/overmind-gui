## REMOVED Requirements

### Requirement: Warning on vibration
**Reason**: The Shelly BLE door/window contacts that replace all contacts in the house report no
vibration, so the warning would go silent house by house. Break-ins while nobody is at home are
covered by `kiosk-intrusion-alarm` instead.
**Migration**: None. Waiting vibration warnings are dropped on the first load of the new version.

### Requirement: Warning stays until confirmed
**Reason**: Only applied to the vibration warning, which is removed.
**Migration**: None. The intrusion alarm has its own rule for staying until it is confirmed.
