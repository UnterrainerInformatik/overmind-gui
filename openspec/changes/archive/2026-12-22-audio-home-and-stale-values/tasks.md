## 1. Server (java-overmind-server, own OpenSpec change there)

- [x] 1.1 Create the change in `java-overmind-server` from this design (D1-D4, D7) and agree the contract of `POST /audio/regroup` with it
- [x] 1.2 `audioRoom.homeVolume` (nullable, 0..100): column, JPA, JSON, record copies, validation; not in the desired-state hooks; verify by test that a CRUD change reaches the running rooms and that 120 is refused
- [x] 1.3 `AudioService`: stop for main group, solo rooms and web players; verify with the fake MA that only playing streams get a command
- [x] 1.4 `POST /audio/regroup` (D3): one membership change, base volumes, then play or stop; tests for solo rooms, open removal, room held by its own group, unavailable speaker, emulated mute, balance, null base volume, main group idle, second call 409, MA down 503
- [x] 1.5 Stop on the edge to away in `IntrusionAlarmService` on its own thread (D1); tests: tile and switch path, server start while away, plan edited while on, end of away, MA not connected
- [x] 1.6 `ZamgService` (D7): 30 s, one more try, hourly rain 10 s without retry, off the crontab thread, timeout named in the log; tests with a slow and a failing fake source
- [x] 1.7 `TransportRegistry.destroyTransport`: remove an empty observer set atomically against a concurrent register; test that a transport registered during a teardown of the same appliance still gets updates
- [x] 1.8 `SseManager`: keepalive as named event `keepalive` every 15 s (D6); test that a failed write still removes the connection
- [x] 1.9 Full `mvn test`, archive the server change, deploy

## 2. Base volumes (production write, only with Gerald's go-ahead)

- [x] 2.1 Read the nine rooms, set `homeVolume` as in design D4, read them back and compare; verify that grouped, volume, mute and EQ are unchanged

## 3. GUI: "Alle zusammen"

- [x] 3.1 `store/rest.ts` and `audioService.ts`: route and `regroup()` with a 60 s time limit, contract noted in the header comment; verify that a 30 s answer does not start the connection recovery
- [x] 3.2 `PlanToolBar.vue`: action after the six tools with a line, included in the width measurement, disabled and marked as working while it runs; texts in de and en
- [x] 3.3 Message for skipped rooms and for a failure
- [x] 3.4 Puppeteer suite, backend mocked: one request per tap, second tap sends nothing, active tool unchanged, skipped room named, error 404/409/503, no scrolling at 1024 and 768 px, six tools plus fade at 360 px

## 4. GUI: live connection and cards

- [x] 4.1 `sseClient.ts`: check for silence (D6), one console line per forced reconnect; unit tests with a fake clock: silence of 45 s reconnects and registers all transports again, any event resets the time, no check without a first `keepalive`, late timer after a sleep, no second connection left open
- [x] 4.2 `Floorplan.vue`: offline state re-evaluated every 15 s, stopped in `beforeDestroy`; reason on the red heat pump card within its size at 1024x600; texts in de and en
- [x] 4.3 Puppeteer suite, backend mocked: events silenced on an open connection -> page red, new connection, cards normal with live values again; server really without heartbeats -> heat pump and air conditioner both offline; brake and bridge reasons

## 5. Verification

- [x] 5.1 Lint, unit tests, build; existing audio, plan and climate suites; `impeccable shot` of the Audio tool and "Fenster / Klima" at 1024x600, 390x844 and 1920x1080 and `impeccable detect --json --changed`; look at the shots, fix real findings, note ignored ones
- [x] 5.2 Live test with Gerald (it sounds in the whole house and sets the house to away): "Alle zusammen" with the main group playing and silent, "Alle WEG" by tile and by switch, position of an audiobook after the stop (D2) — confirmed by Gerald, 2026-12-28
- [x] 5.3 Weather panel shows a current time again once GeoSphere answers (2026-12-28 10:05: "Stand 10:00", `measuredOn` 08:50Z)
- [x] 5.4 Leave "Fenster / Klima" open on Gerald's laptop for at least 60 minutes, with one sleep in between; the heat pump card stays normal; read the console lines and note in the design what interrupted the connection — confirmed by Gerald, 2026-12-28, on two computers; console lines not recorded, cause not determined (see Risks in the design)
