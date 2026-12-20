## REMOVED Requirements

### Requirement: KioskPresence view mirrors KioskLights structure
**Reason**: There is no presence view and no lights view any more; both are tools of one plan page.
**Migration**: Präsenz is the tool of that name (capability `kiosk-plan-tools`); it shows the occupancy sensors with the same filter and the "Details" toggle of the tool bar.

### Requirement: Routing and navigation
**Reason**: The presence plan has no route and no view of its own.
**Migration**: `/app/kioskpresence` opens the plan page with the tool Präsenz (capability `kiosk-plan-tools`, "Address per tool"); the navigation drawer links to that address.
