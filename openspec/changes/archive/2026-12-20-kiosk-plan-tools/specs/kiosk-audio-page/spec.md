## ADDED Requirements

### Requirement: Audio page in the settings menu

The kiosk settings menu (capability `kiosk-frame`) SHALL have an entry "Audio" that opens the
kiosk audio page. The kiosk overview SHALL show no "Audio" tile.

#### Scenario: Open the audio page from the settings menu
- **WHEN** the user opens the settings menu on any kiosk page and taps "Audio"
- **THEN** the app navigates to `/app/kioskaudio`

#### Scenario: No tile
- **WHEN** the kiosk overview is open
- **THEN** no navigation tile "Audio" is shown

## REMOVED Requirements

### Requirement: Audio tile on the kiosk overview
**Reason**: The page is opened from the kiosk settings menu; its tile left the overview (decided by the user on 2026-12-20).
**Migration**: See "Audio page in the settings menu".
