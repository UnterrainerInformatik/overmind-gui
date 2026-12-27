## 1. Preconditions

- [x] 1.1 Gerald confirms that a song plays to the alarm's end and starts again when it is shorter (the light at the
      wake time and a theme's colours with a song are decided, 2026-12-27)
- [x] 1.2 Archive `kiosk-wake-alarm`
- [x] 1.3 Hand `ai/draft-wake-alarm-rooms-and-music-for-server.md` to the server session; its answer names the fields
- [x] 1.4 The server part is live; update `design.md` and the head of `wakeAlarmService.ts` with the real contract
- [x] 1.5 Mock of the editor with "Eigene Musik", the song search and the three kinds of light at 1024x600 and
      390x844; approved by Gerald (2026-12-27, `ai/mocks/kiosk-wake-alarm-music.html`)

## 2. Implementation

- [x] 2.1 `wakeAlarm.ts`: the room's kind of light, the song in state, body and new alarm, the clock times per kind;
      unit tests
- [x] 2.2 `wakeAlarmService.ts`: preview with a song
- [x] 2.3 Editor: sentence about the room's light, lead time left out for a switched light, sentence per kind
- [x] 2.4 Editor: "Eigene Musik", the chosen title, the row "Farben" in a room with a colour lamp, no saving without
      a song
- [x] 2.5 Song picker on `AudioLibrarySearch.vue`: songs only, a tap takes one, error and retry
- [x] 2.6 List: the song's title in place of the theme
- [x] 2.7 Both locale files

## 3. Checks

- [x] 3.1 Puppeteer tests with mocked states and blocked writes for every scenario
- [x] 3.2 Screenshots at 1024x600, 390x844 and 1920x1080 and the design detector, as required by `CLAUDE.md`
- [x] 3.3 Update `ai/memory/kiosk-mode.md`, `views-and-components.md` and `webservices-layer.md`

## 4. Live check (with Gerald)

- [x] 4.1 An alarm in a room with a dimmer and in one with a switched light; an alarm with a song; preview of a song
