## 1. Recovery module

- [x] 1.1 Create `src/utils/connectionRecovery.ts`: ladder with injected functions (restartClient, checkHealth, reload, now, storage, notify), `reportStall`, `reportChunkError`, `reportSuccess`, coalescing of concurrent stalls, 5-min reload guard in sessionStorage
- [x] 1.2 Unit tests in `tests/unit/connectionRecovery.test.js`: restart helps; health fails → reload; second stall within 5 min → hint, no reload; after 20 min → reload again; three stalls → one recovery; chunk error skips step 1 and reloads at the target; success hides the hint

## 2. REST client

- [x] 2.1 `axiosUtils.ts`: own axios instance (`timeout` 10000) plus AbortController; every call passes `signal`; `restart()` cancels everything in flight and creates a new instance and controller
- [x] 2.2 `appendErrorCatcher`: cancelled → `error.cancelled = true`, no stall; no `response` → `reportStall()`; success → `reportSuccess()`; the error object for callers otherwise stays the same
- [x] 2.3 Optional `{ timeoutMs }` for the calls that need it; 60000 for cameraTest, nodeTest, nodeStreamProbe (`camerasService.ts`) and reloadAppliances (`systemService.ts`); look for further long calls (archive saving, migrations, recording jobs) and set them too
- [x] 2.4 `axiosUtils.rawPost(url, body, headers)` and `src/utils/sseClient.ts` `httpPost` switched over to it
- [x] 2.5 Health check through the fresh client against `application.health` with a 5 s limit

## 3. Router and display

- [x] 3.1 `src/router/index.ts`: remember the target in `beforeEach`; `onError` recognises ChunkLoadError / "Loading chunk … failed" and calls `reportChunkError(href)`
- [x] 3.2 Wiring in `App.vue`/`main.ts`: restartClient = `axiosUtils.restart()` + `SseClient.reconnectNow()`; reload = `location.assign(url)` / `location.reload()`
- [x] 3.3 Snackbar "connection renewed – please tap again" after step 1 succeeds
- [x] 3.4 Persistent hint "server not reachable" with a "reload" button for step 3, visible in kiosk mode too; disappears on `reportSuccess`
- [x] 3.5 Texts in `src/locales/de-AT.json` and `en-US.json`
- [x] 3.6 Check that cancelled calls (`error.cancelled`) do not cause error toasts in views (at least the kiosk views and audioState)

## 4. Verification

- [x] 4.1 `npm run lint` without errors, `npm run build` passes, unit tests green
- [x] 4.2 Headless Puppeteer against `npm run serve` with ALL backend requests mocked: `/execute` hangs → snackbar, no reload; additionally `/health` hangs → reload; stuck again within 5 min → hint, button reloads, a successful call hides the hint
- [x] 4.3 Puppeteer: a chunk URL answered with `index.html` → tap on a page that is not loaded yet reloads at its address
