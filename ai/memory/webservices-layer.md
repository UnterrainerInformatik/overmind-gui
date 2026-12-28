---
name: webservices-layer
description: How REST calls are structured — BaseService, axiosUtils, endpoint resolution via store, and the singleton convention used by every service.
---

# REST / webservices layer

## Files

```
src/utils/
├── axiosUtils.ts                                # the HTTP engine (singleton)
└── webservices/
    ├── interfaces/
    │   ├── CrudService.ts            # getById, getList, getFirst, del, put, post
    │   ├── BaseService.ts            # default impl delegating to axiosUtils
    │   └── GetListConfigObject.ts    # { size?, offset?, additionalQueryParams? }
    ├── appliancesService.ts          # + execute commands (on/off/brightness/rgb/white)
    ├── applicationService.ts         # /, /version, /health, /datetime
    ├── eventsService.ts              # POST /triggerevent (not CRUD)
    ├── guiSwitchesService.ts         # empty subclass of BaseService
    ├── guiWindowContactsService.ts   # empty subclass
    ├── localizedDataService.ts
    ├── plansService.ts               # + execute, getOrderedPlans, isPlanEnabled
    ├── sunRiseSetService.ts
    ├── vacuumProgramService.ts       # cleaning programs of the robot vacuums: GET all, PUT one (not a BaseService)
    ├── wakeAlarmService.ts           # wake alarms: state, CRUD, themes, stop, preview (not a BaseService)
    └── systemService.ts
```

## The singleton idiom (copy-pasted everywhere)

```ts
export class FooService extends BaseService {
  private static instanceField: FooService
  constructor () { super('uinf', 'fooEndpointKey') }
  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new FooService())
    }
    return this.instanceField
  }
}
export const singleton = FooService.getInstance()
```

Views import it as `import { singleton as fooService } from '@/utils/webservices/fooService'`.
The `this.instanceField || (…)` expression is a no-op belt-and-suspenders.

## How a call flows

1. View calls `appliancesService.getById(145)`.
2. `BaseService.getById` calls `axiosUtils.getById('uinf', 'appliances', 145)`.
3. `axiosUtils.buildBaseUrl('uinf')` uses `objectUtils.getDeepProperty('uinf',
   store.getters['rest/config'].servers)` → `{protocol, address, port}` →
   `https://overmindserver.unterrainer.info:443`.
4. The endpoint key `'appliances'` is resolved against
   `store.getters['rest/config'].endpoint` → `'/setup/appliances'`.
5. A bearer token is read from `store.getters['keycloak/token']` (⚠ see
   known-issues.md — that module is not registered).
6. Request fires. On error, `appendErrorCatcher` extracts `err.response.status`
   and `err.response.data.message`, calls `log.error(msg, 'communication',
   status)` (which routes to the snackbar — but the logger is deactivated by
   default, so errors are silently swallowed).

## Endpoint registry

Defined once in `src/store/rest.ts`:

```
rest/config/endpoint = {
  application: { name, version, health, datetime },
  crontabs, logs, appliances, guiSwitches, localizedData, plans,
  orderedPlans, execute, triggerEvent, reload, applianceToMappings,
  mappingEntries, usedSwitches, guiWindowContacts, initialize, reboot,
  reloadAppliances, sunRiseSet
}
```

Services reference endpoints **by key string**, not by hard-coded paths. To
add a new endpoint, extend `rest.ts` AND pass the key into the service
constructor or ad-hoc call.

## Vacuum programs (`vacuumProgramService.ts`, openspec change `kiosk-vacuum-program`)

Endpoint key `vacuumPrograms` (`/vacuumprograms`). The contract is in the
file's head and in java-overmind-server's
`ai/draft-robot-vacuum-for-frontend.md`, "Programs". What to know:

- `GET` answers a list with one entry per robot vacuum, also without a
  program: `{ applianceId, enabled, slots [{ time, days }], suspended,
  nextStart }`. `nextStart` is epoch ms (not a UTC text as elsewhere), `null`
  while off, suspended or without a time; `time` is a clock time of the house.
- `PUT /vacuumprograms/<id>` takes `enabled`, `slots` or both; a missing field
  stays. `slots` is always the whole list, in the order sent; `[]` removes the
  times. The answer is the stored entry: no read needed afterwards.
- The state field `programEnabled` is missing while there are no times, comes
  over SSE and is in `COMPACT_PATHS`. `suspended` (vacation, plan 102) and the
  times are in no state and no event.
- 400 and 404 carry `{ reason }` in English and change nothing. A 503 (`the
  vacuum programs are busy`, `interrupted`) or no answer means the outcome is
  not known: the service marks the error `outcomeUnknown` and
  `vacuumLive.writeProgram` reads the route again before it throws.

## Wake alarms (`wakeAlarmService.ts`, openspec change `kiosk-wake-alarm`)

Endpoint keys `wakeAlarmState`, `wakeAlarms`, `wakeAlarmThemes`,
`wakeAlarmStop` and `wakeAlarmPreview` (the last two carry `{roomId}`). The
contract is in the file's head and in java-overmind-server's
`ai/primer/endpoints.md`, "Wake alarm". What to know:

- The state (`GET /wakealarm/state`) also comes as the SSE event `wake-alarm`,
  to every connection without registration and **not on connect**:
  `wakeAlarmState.ts` reads it on first use, on every SSE `connected` and when
  the display wakes up. An answer that an event overtook is dropped.
- A write's answer has no `nextRingAt`: read the state afterwards.
- There are no routes for on/off and mute. `PUT /wakealarms/<id>` takes the
  whole alarm; volume and lead time left out fall back to the defaults, so
  always build the body with `bodyOf()` (`src/utils/wakeAlarm.ts`).
- A refusal is 400 (preview: 409) with `{ reason }` in English, on the error
  as `serverReason`; `refusalKey()` maps the known ones to German sentences.
- `time` is a clock time of the house (Europe/Vienna) and is shown as sent;
  only the time left is counted on the device, from `nextRingAt` (UTC).
- Change `kiosk-wake-alarm-rooms-and-own-music` (server:
  `wake-alarm-rooms-and-songs`): `rooms[].light` is `colour`, `dimmer` or
  `switch` (a missing or unknown one counts as `colour`, `lightOf()`). An
  alarm has `mediaUri` (`library://track/<id>` or null) and `mediaName` (set
  by the server). `theme` stays required. A `PUT` without `mediaUri` takes the
  song away, so `bodyOf()` always carries it. `lightLeadMinutes` is stored and
  ignored in a `switch` room: send it unchanged. The preview takes `mediaUri`
  beside `theme`. Refusals for a song that is gone or cannot be checked have
  their own German sentences (`refusalKey()`: `songGone`, `songUnchecked`).

## Auth

Bearer token via `Authorization: Bearer <token>` if `store.getters['keycloak/token']`
returns a truthy value; otherwise no header. See known-issues.md — this getter
is currently always undefined.

## Statuses that are an answer

`post(..., { answerStatuses: [403, 409, 423] })` resolves with
`{ status, data }` for these and every 2xx, without a log entry or a stall;
everything else rejects as usual. The request body is taken off such an error,
because an axios error carries it: used for the PIN routes of
`intrusionAlarmService.ts`. A `null` data provider sends no body.

## dataProvider pattern for PUT/POST

`put(id, () => bodyObject)` and `post(() => bodyObject)` take a zero-arg function,
not the body directly. `axiosUtils.provideData` also supports passing a string
path to a Vuex getter (`store.getters[dataProvider]`), though no code in this
repo currently uses that variant.
