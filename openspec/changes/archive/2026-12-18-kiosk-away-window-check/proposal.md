## Why

When the last person leaves and sets the house to "Alle WEG", nobody is told that a window is still
open or tilted. The kiosk info bar is the right place to say so, but today it can only show one
short message, cuts long texts off, and has no way to confirm a message.

## What Changes

- **Window check on "Alle WEG"**: as soon as the house switches to away (kiosk tile or the switch at
  the entrance), every window and door contact except the entrance door is checked. If any is open
  or tilted, the info bar turns red, blinks and names each one ("Fenster Bad ist gekippt").
- **Vibration warning**: when a window contact reports a vibration, a yellow message names the
  window and the time. It stays until it is confirmed.
- **Message list behind the bar**: messages no longer displace each other for good. All active ones
  stay in a list, like toasts; the bar shows the first, and a counter shows how many wait behind it.
- **Order by colour**: red before yellow before green before grey. Within a colour, the older
  message stays until it is confirmed or withdrawn. **BREAKING (internal)**: until now the priority
  number came before the severity, and the newest message won.
- **Scrolling text**: a text that does not fit runs through the bar, fairly fast but readable,
  instead of ending in an ellipsis.
- **Confirm button** at the far right for messages that can be confirmed. The water alarm keeps
  having none: it ends only when the sensor is dry.
- Blinking stays a per-message choice (exists already).

Confirming applies to the device it is done on. Other tablets and phones keep their message.

## Capabilities

### New Capabilities
- `kiosk-away-window-check`: the check for open and tilted windows when the house is set to away.
- `kiosk-vibration-warning`: the warning when a window contact reports a vibration.

### Modified Capabilities
- `kiosk-info-bar`: message list, order by severity first, waiting counter, scrolling text, confirm
  button.
- `kiosk-flood-alarm`: a long alarm text scrolls instead of being cut off.

## Impact

- `src/utils/kioskInfoBar.ts`, `src/components/KioskInfoBar.vue`, `src/styles/_kiosk.scss`.
- New renderless producer component, mounted in `src/App.vue`; texts in `src/locales/*.json`.
- `src/components/KioskFloodAlarm.vue`: its load/live-update code moves into a shared helper.
- One more small request per kiosk device (the away plan, every 2 s). No API change.
- The backend part (`unify-window-contact-state` in `java-overmind-server`) is live. Every window
  still has to be tested for real before the check can be trusted.
