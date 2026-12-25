## Why

The server gets an entry delay of one minute for the entrance (java-overmind-server change
`intrusion-silent-entry-delay`). The panels should show that it runs, without words: whoever comes home
is reminded of "Alle da", and an intruder sees that the house reacts.

## What Changes

- While the server reports a running entry delay, the red frame around the screen pulses on every kiosk
  page, and the active "Weg" button on the overview pulses red.
- The wall panels wake up when the delay starts and stay lit until it ends, so the pulse is seen in the
  dark as well.
- No message, no countdown, no tone. When the delay ends, frame and button are steady again; a raised
  alarm is shown as before.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `kiosk-intrusion-alarm`: pulsing frame and "Weg" button and a lit display during the entry delay.

## Impact

- `src/utils/intrusionAlarm.ts` (new field), `KioskArmingCountdown.vue` (frame),
  `KioskMultiStatePanel.vue` and `KioskOverview.vue` (button), `src/styles/_kiosk.scss` (keyframes).
- Uses the display helper of change `kiosk-wake-on-warning`; implement that one first.
- Needs `entryDelayUntil` from the server; without it nothing changes.
