## Why

Since 2026-12-28 the server arms the intrusion alarm for "Urlaub" as well as for "Weg", and it can ask for a PIN to
disarm. The kiosk knows neither: it reads "away" from plan 65 only, so during a vacation it shows no countdown, no red
frame and no window warning, and without a number pad no PIN can be set, because then nobody could disarm at a panel.

Sources in java-overmind-server: `ai/draft-intrusion-alarm-vacation-for-frontend.md`,
`ai/draft-intrusion-alarm-pin-for-frontend.md`, routes in `ai/primer/endpoints.md` ("Intrusion alarm").

## What Changes

**Alarm during a vacation**

- Whether the house is empty, since when, and whether it is armed comes from the server's alarm state for both modes.
  Plan 65 (and 102) is no longer read for it.
- Countdown, red frame and the window check work for "Urlaub" as for "Weg". The countdown names the mode.
- The tile "Alle" marks no state while only "Urlaub" is on; "daheim" then ends the vacation too.

**PIN**

- A number pad disarms the house. While a PIN is required, it opens by itself on a wall panel that is woken and when
  the entry delay starts, and the tiles "Alle" and "Urlaub" open it instead of switching.
- Wrong PIN, attempts left, lock and "could not be checked" are told apart. After the third wrong PIN the pad is locked.
- The settings menu offers "Entsperren" while the pad is locked: a second PIN, one attempt per opening.
- While the vacation is paused by a PIN, "Urlaub pausiert" stands in place of the tile "Urlaub", with "Fortsetzen" and
  "Urlaub beenden".

**Fix**

- The wide frame of the entry delay no longer covers the upper part of the clock in the info bar.

As long as no PIN is set in the database, nothing of the second part is visible.

## Capabilities

### New Capabilities
- `kiosk-alarm-pin`: the number pad, when it opens and closes, its answers, the lock and unlocking

### Modified Capabilities
- `kiosk-intrusion-alarm`: countdown and red frame for both modes, from the server's state; coming home with a PIN
- `kiosk-away-window-check`: the window check runs for "Urlaub" too
- `kiosk-overview-tiles`: "Alle" and "Urlaub" follow the alarm state; the tile "Urlaub pausiert"

## Impact

- Code: `utils/intrusionAlarm.ts`, `intrusionAlarmState.ts`, `arming.ts`, `kioskDisplay.ts`, `axiosUtils.ts`,
  `webservices/intrusionAlarmService.ts`, `store/rest.ts`; `utils/awayState.ts` goes away; `KioskArmingCountdown`,
  `KioskWindowAlerts`, `KioskMultiStatePanel`, `KioskSettingsMenu`, `KioskOverview`, `App.vue`; new components for the
  pad and the paused tile; both locales.
- API: `POST /intrusionalarm/disarm`, `/unlock`, `/vacation/resume`, `/vacation/end`; new fields of
  `GET /intrusionalarm` and the event `intrusion-alarm`. All are live on the server.
- After the deploy the PINs are set in the database (java-overmind-server change `intrusion-alarm-pin`, tasks 7.2, 7.3).
- Mock: `ai/mocks/kiosk-alarm-pin.html`.
