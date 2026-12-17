## Context

See proposal.md – Why. Current state:

- `axiosUtils.ts` sends every call through the global `Vue.axios` (axios 0.27), without a `timeout` and without cancellation. `appendErrorCatcher` turns every failure into `Error('Internal Error.')` with `status`; a missing `err.response` (network error) is not told apart from an HTTP error.
- `sseClient.ts` posts the transport register/deregister calls directly with `Vue.axios.post`, past `axiosUtils`.
- `doubleTakeService.ts` uses its own `axios` import (a different host) and stays out of scope.
- All 23 routes are lazy (`() => import(...)`), there is no `router.onError`. nginx answers a missing file with `index.html` (`try_files … /index.html`, `error_page 404 /index.html`); webpack then rejects the chunk with a `ChunkLoadError` ("Loading chunk N failed").
- `App.vue` already calls `SseClient.reconnectNow()` when the page wakes up and draws the red SSE border.
- The backend has `/health` (`rest/config` → `application.health`).

## Goals / Non-Goals

**Goals:**
- Detect a stuck page from the calls the page already makes; no extra polling while everything works.
- One recovery at a time, no reload loop.
- The ladder logic is a small module without Vue/axios dependencies, so that it can be unit tested.

**Non-Goals:**
- Not repeating stalled calls (writes must not go out twice).
- No version check or "new version available" banner; the GUI update case is covered through the failing chunk.
- No change to the red SSE border or the SSE backoff.
- `doubleTakeService` (other host) and video streams (go2rtc) stay as they are.

## Decisions

### 1. Own axios instance with timeout and AbortController

`axiosUtils` holds `client = axios.create({ timeout: 10000 })` and an `AbortController`; each call passes `signal: controller.signal`. `restart()` calls `controller.abort()` and then creates a new instance and a new controller. Every later call reads the current `client`/`signal`, so callers notice nothing.

Long calls pass their own time limit: `postToPath`/`getResponse` get an optional `options` parameter `{ timeoutMs }`; `camerasService` (cameraTest, nodeTest, nodeStreamProbe) and `systemService.reloadAppliances` pass 60000.

*Alternative:* keep the global `Vue.axios` and only set `axios.defaults.timeout`. That is rejected: it cannot cancel what is already in flight, and "restart the client" would be an empty promise.

*Limit:* JavaScript cannot close the browser's sockets. Cancelling frees the request slots (that is what blocks under HTTP/1.1). If a dead connection stays in the pool anyway, `/health` fails, and step 2 (reload) covers that case.

### 2. Classifying stalls in `appendErrorCatcher`

- `axios.isCancel(err)` / `err.code === 'ERR_CANCELED'` → a call cancelled by the restart; it is passed on as an error but does **not** report a stall (otherwise the restart would trigger itself).
- `!err.response` (timeout `ECONNABORTED`, network error) → `recovery.reportStall()`.
- `err.response` present → HTTP error, no stall.
- Every successful answer → `recovery.reportSuccess()` (hides the step-3 hint).

The error a caller gets stays as before (`'Internal Error.'`, `serverMessage`, `status`), so the existing error handling is unaffected.

### 3. Recovery module `src/utils/connectionRecovery.ts`

A state machine with injected functions: `restartClient()`, `checkHealth(): Promise<boolean>`, `reload(url?)`, `now()`, `storage` (sessionStorage), `notify(kind)`. Wiring happens in `App.vue` / `main.ts`.

- `reportStall()`: if a recovery is already running → ignore (coalescing). Otherwise step 1: `restartClient()` (axios restart + `SseClient.reconnectNow()`), then `checkHealth()` with a 5 s limit through the fresh client.
  - ok → `notify('renewed')` (snackbar via `Snackbar.vue`/the existing pattern, i18n).
  - not ok → `escalate()`.
- `reportChunkError(targetUrl)` → `escalate(targetUrl)` straight away.
- `escalate(url)`: read `sessionStorage['overmind.autoReloadAt']`; if it is less than 5 min ago → `notify('hint')` (persistent hint). Otherwise write the timestamp and call `reload(url)` (`window.location.assign(url)` or `location.reload()`).
- `reportSuccess()`: hides the hint if it is shown.

sessionStorage instead of localStorage: the guard belongs to this tab and survives the reload; a new tab starts fresh.

### 4. Chunk errors through the router

`router.beforeEach` remembers the target route; `router.onError(err)` checks `err.name === 'ChunkLoadError' || /Loading (CSS )?chunk \S+ failed/.test(err.message)` and calls `reportChunkError(router.resolve(target).href)`. Other router errors are left alone.

### 5. SSE register through `axiosUtils`

`sseClient.ts` `httpPost` uses the managed instance (new public method `axiosUtils.rawPost(url, body, headers)`), so it gets the time limit, the cancellation and the stall reporting too.

### 6. Display

- Step 1 succeeded: snackbar, a few seconds, text "Verbindung erneuert – bitte nochmal tippen" / "Connection renewed – please tap again".
- Step 3: persistent dialog/banner over the page (also in kiosk mode), text "Server nicht erreichbar" plus a "Neu laden" / "Reload" button; it disappears through `reportSuccess()`.

## Risks / Trade-offs

- [A real 10 s call that is not on the long list gets cancelled] → step 1 then only cancels and checks `/health`; with the server up the user just sees the note. In the task list, look for further long calls (archive saving, migrations) and set their time limit.
- [The server is just down for a few seconds during an update] → step 1 fails, step 2 reloads the page; when the server is back, the page loads normally. If it is still down, step 3 shows the hint until a call succeeds. The red SSE border still shows as before.
- [Cancelled calls show error messages in the views] → views that show a toast on errors may show one per cancelled call. While implementing, check that cancelled calls are not shown as errors (flag `error.cancelled = true`).
- [Reloading while the user is typing (playlist editor, setup forms)] → this only happens when the server did not answer anyway; the input could not have been saved. Acceptable.

## Migration Plan

GUI only; deploy via push to master. Rollback = revert. Testing: unit tests for the ladder (`tests/unit`), browser test in headless Puppeteer with **all** backend requests mocked (delay `/execute` → step 1; additionally block `/health` → step 2; a second stall within 5 min → hint; a chunk URL answered with `index.html` → reload at the target).
