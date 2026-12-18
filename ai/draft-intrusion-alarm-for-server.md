# Draft for java-overmind-server: intrusion alarm while away, with push

Primer for an OpenSpec change in `java-overmind-server`. The GUI side is the
change `kiosk-intrusion-alarm` in `overmind-gui` (specs under
`openspec/changes/kiosk-intrusion-alarm/specs/`, archived there once it is done).

## Why

The kiosk pages raise an intrusion alarm while the house is set to "Alle WEG",
but only on devices that have a kiosk page open. Nobody hears it when nobody is
at home. The server sees every change anyway and can push the alarm to a phone.

## What the server should do

Same rules as the GUI (`src/utils/intrusionAlarm.ts` in `overmind-gui`), so
both agree on what counts:

- **Armed**: plan 65 ("Alle WEG") is enabled and its `editedOn` is at least
  5 minutes ago. Away is set either on a kiosk tile or with the switch at the
  entrance; both must update `editedOn` (GUI task 1.4 checks the switch).
  Disarmed as soon as plan 65 is disabled.
- **Triggers**, each a *change* seen while armed, never a state that was
  already there when arming:
  - `motions[0].motion` `false → true` on an enabled `MOTION_SENSOR` with the
    tag `Keller` or a tag starting with `Stiege` (today 68, 92, 104, 112, 113,
    115, 118). Ground and upper floor rooms stay out: the robot vacuum runs
    there.
  - `relays[0].state` `→ "ON"` from a known other value on an enabled appliance
    with `usageType` `LIGHT` and the tag `Keller` (today 96, 102, 116, 117,
    119; RELAY and DIMMER).
  - a door/window contact (enabled `CONTACT_SENSOR`, except the entrance door
    34) going closed → open/tilted, or tilted → open. Tilted means
    `|closures[0].tilt| >= 2` while `open` is true (`contactState.ts`).
  Selection by tags, not ids, so a swapped device that takes over the tags
  keeps counting.
- **Push**: one notification per trigger to the user's phone, naming the
  device and the time ("Einbruch? Bewegung Stiege UG-EG – UG, 14:32"). At most
  one push per device per arming, so a person walking around does not send
  dozens. There is no push channel in the server yet: choose one (e.g. ntfy,
  self-hosted or ntfy.sh, or Pushover) in the proposal and ask the user.
- **No API change needed** for the GUI. Later the server could expose its alarm
  state, so confirming is shared between devices (GUI design D9); not part of
  this change.

## Points to check before proposing

- Do BLE motion sensors (replacements are planned) report `motions[0].motion`?
  If not, map them there before they are swapped in, as was done for the
  contacts' `closures[0]`.
- Short motion pulses: the server must react to the edge, not to a polled
  value.
- Does any plan switch a basement light on while away? The user says none does
  ("Alle WEG" switches lights off); a plan doing so would cause false alarms.
