# Draft for java-overmind-server: push the water alarm through ntfy

Primer for an OpenSpec change in `java-overmind-server`, to be proposed **after**
`server-intrusion-alarm` is implemented: it reuses that change's
`notifications/NtfyClient` and the settings `OVERMIND_NTFY_URL/TOKEN/TOPIC`
(344048a9). The GUI needs no change.

## Why

The kiosk pages show the water alarm (`KioskFloodAlarm.vue`, top priority in
the kiosk info bar), but only on devices that have a kiosk page open. Nobody
sees it when nobody is at home, and water is the alarm where minutes count.
The intrusion alarm gets a push to the phone; the water alarm needs one too.

## What the server should do

Same definition of "wet" as the GUI (`src/utils/floodState.ts` in
`overmind-gui`):

- **Watched**: every enabled appliance of type `FLOOD_SENSOR` (by type, not by
  ids, so a new sensor counts at once).
- **Wet**: `floods[0].flood === true`. `lastTimeOnline` does not matter: the
  sensor sleeps for hours, its last report stays valid until the next one.
- **Push on wet**: when a sensor changes from not wet (or unknown, see below)
  to wet, send one push: title `Wasseralarm`, body `<name>, <HH:mm>` (name
  without the device-class prefix, like the intrusion push), priority 5
  (urgent), tag `droplet`. Independent of any arming: it also pushes while
  people are at home.
- **Reminder** while still wet: one more push of priority 5 every 10 minutes
  (user's choice), for at most 4 reminders, so a sensor sitting in water is not
  forgotten but does not ping all night.
- **Push on dry**: when the last report goes back to not wet, one push of
  priority 2, `Wasseralarm vorbei`, tag `white_check_mark`. The Shelly Flood
  reports dry as soon as it notices it (user, 2026-12-18), so this comes at once.
- **Own topic** (user's choice): water pushes go to a separate topic, so the
  phone can give them their own sound. New setting `OVERMIND_NTFY_FLOOD_TOPIC`
  next to `OVERMIND_NTFY_TOPIC` (intrusion), default e.g. `overmind-wasser`; it
  must start with `overmind`, because the ntfy user `overmind` may only write
  to `overmind*`. `NtfyClient` needs the topic as a parameter of the send call.
  The user created `OVERMIND_NTFY_FLOOD_TOPIC` as a GitHub Actions variable
  (2026-12-18). Today the intrusion topic is a fixed value in
  `deploy/docker-compose.yml` and only `OVERMIND_NTFY_TOKEN` goes through the
  pipeline, so the change must: add `OVERMIND_NTFY_FLOOD_TOPIC:
  ${{ vars.OVERMIND_NTFY_FLOOD_TOPIC }}` to the env of the "Make envfile" step
  and to its name list in `.github/workflows/pipeline.yml`, and add
  `- OVERMIND_NTFY_FLOOD_TOPIC=${OVERMIND_NTFY_FLOOD_TOPIC}` to the server's
  environment in `deploy/docker-compose.yml`. Unset or empty: water pushes are
  skipped (log once at start), the intrusion push is unaffected.
- **Server start**: a sensor that is already wet when the server starts
  SHALL push (once), because a restart must not swallow a running alarm. A
  sensor whose first known value is dry pushes nothing.
- No confirm, no REST endpoint, no SSE event: the alarm ends when the sensor
  is dry (the kiosk bar has no confirm button for it either).
- A failed push only logs a warning (the `NtfyClient` retries after 5 s and
  30 s); without ntfy settings the push is skipped.

## Points to check before proposing

- The state-change callback of `StateChangeFanOut` (used by the intrusion
  service) is the hook to use: react to the edge in `floods[0].flood`.
- The user subscribes to the new topic in the ntfy app after deploy.
