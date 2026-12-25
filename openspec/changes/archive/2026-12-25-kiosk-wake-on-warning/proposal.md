## Why

The wall panels cover the page with a black screensaver after 30 seconds. A water alarm, an intrusion
or an open window is then announced on a black display, and nobody sees it unless they happen to
walk past the camera.

## What Changes

- Whenever a yellow or red message appears in the info bar, every wall panel ends its screensaver and
  switches its display on by itself, at any time of day.
- Water alarm and intrusion alarm keep the display lit until they end or are confirmed. Other warnings
  keep it lit for at most 10 minutes, so a window left open does not light the panels for a whole holiday.
- Green and grey messages wake nothing.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `kiosk-info-bar`: warnings light up the panel.

## Impact

- New helper `src/utils/kioskDisplay.ts` around the JavaScript interface of Fully Kiosk Browser.
- One renderless watcher of `kioskInfoState`, mounted in `App.vue`. No producer changes.
- No server change and no change of the panels' settings.
- Change `kiosk-entry-delay-pulse` uses the same helper; implement this one first.
