## Why

The vibration warning cannot stay: the new Shelly BLE door/window contacts, which will replace all
contacts in the house, report no vibration. While the house is set to "Alle WEG", motion, light and
window changes are a better sign of a break-in. Today nothing reports them: the open-window message
only says what is open, not that something was opened while nobody is at home.

## What Changes

- **Intrusion alarm while away**: 5 minutes after the house is set to "Alle WEG" (kiosk tile or the
  switch at the entrance), the alarm is armed. From then on until away ends, each of these triggers
  it:
  - motion on either staircase (UG–EG and EG–OG, both sensors of each),
  - motion in a basement room,
  - a basement light switching on,
  - a window or door being opened or tilted, except the entrance door.
  Rooms on the ground and upper floor stay out, because the robot vacuum runs there.
- **Red, blinking message** on every kiosk page: it names every trigger with its time ("Einbruch?
  Bewegung Stiege UG-EG (14:32) · Fenster Bad geöffnet (14:33)"). It stays until it is confirmed,
  also after away ends and after a page reload. Only the water alarm comes before it.
- **Alarm tone** on the kiosk devices, repeating until the message is confirmed on that device.
- **Push from the server** (separate proposal for `java-overmind-server`): the server watches the
  same triggers, so the alarm also reaches a phone when no kiosk page is open.
- **Vibration warning removed**: **BREAKING** the yellow vibration message and its stored entries
  are gone. The contacts dialog still shows the raw vibration value where a contact has one.

Confirming applies to the device it is done on, as with the other kiosk messages.

## Capabilities

### New Capabilities
- `kiosk-intrusion-alarm`: arming after "Alle WEG", the triggers, the alarm message and the alarm
  tone.

### Modified Capabilities
- `kiosk-vibration-warning`: both requirements are removed.

## Impact

- New renderless producer component next to `KioskWindowAlerts.vue`, mounted in `src/App.vue`;
  the away polling moves into a shared helper, so it runs once for both.
- `src/utils/liveApplianceList.ts`: more than one appliance type and text values (a light's
  `"ON"`/`"OFF"`).
- `src/components/KioskWindowAlerts.vue`, `src/utils/windowAlerts.ts`, `src/locales/*.json`,
  `tests/unit/windowAlerts.test.js`: vibration code and texts removed.
- One SSE transport more per kiosk device (motion sensors and basement lights). No API change.
- Which sensors and lights count is read from their tags (`Keller`, `Stiege …`), so a swapped
  device that takes over the old one's tags keeps counting.
- Backend: a follow-up proposal for detection and push in `java-overmind-server`.
