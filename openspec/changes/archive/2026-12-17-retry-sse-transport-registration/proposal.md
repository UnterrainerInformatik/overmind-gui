## Why

A live-update registration (`POST /sse/transports/register`) that fails is never tried again as long as the SSE connection itself stays up. The client only registers again after a new `connected` event. The connection recovery (change `recover-unresponsive-page`) makes this more likely: its client restart cancels every REST call in flight, a register call included, and `reconnectNow()` leaves a healthy SSE connection alone. A register call that runs into the 10 s time limit, or that hits the server while it restarts (no answer, 502/503/504), ends the same way. The tile, panel or floorplan behind it then shows stale values without any sign until someone reloads the page, which is exactly what the kiosk tablets on the wall must not need.

`Floorplan.vue` makes it worse: it `await`s `registerTransport()`, so a rejected registration also loses its handle. Nothing unregisters it later, but the next reconnect registers it again.

## What Changes

- A registration that fails for a temporary reason is tried again with a growing pause (1 s, 2 s, 4 s … up to 30 s), for as long as the handle exists and the SSE connection is the same. Temporary means: no answer from the server (network error, time limit), a call cancelled by the client restart, or 502/503/504.
- While the retries run, the `registerTransport()` Promise stays pending and `sub.error` stays `null`. Callers see no error for a failure that heals itself.
- Every other failure (4xx such as an invalid `minValueDelta`, 500) stays final, as today: the Promise rejects, `sub.error` is set, no retry.
- Retries stop when the handle is unregistered or the subscription closed, and when the SSE connection drops or reconnects (the new `connected` event registers every handle anyway).
- The library stays free of axios: the wrapper `src/utils/sseClient.ts` tells it which errors are temporary through a new optional config hook. Without the hook the library behaves as before (no retry).
- The spec text of the wrapper is brought up to date: `httpPost` goes through `axiosUtils.rawPost`, not `Vue.axios.post` (changed by `recover-unresponsive-page`).

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `sse-transport-client`: registration retries after temporary failures; the wrapper supplies the "temporary?" decision and uses the managed REST client; a failed subscription registration only surfaces as `sub.error` when the failure is final.

## Impact

- `src/lib/sse-client/sseClient.ts`, `types.ts`: retry state per handle record (timer, attempt, generation), new optional config `isRetryableRegisterError(err)` and `registerRetryMaxDelayMs`.
- `src/utils/sseClient.ts`: supplies `isRetryableRegisterError` (`err.cancelled`, no HTTP status, 502/503/504).
- `src/lib/sse-client/README.md`: document the new config fields.
- No change to callers (`Floorplan.vue`, `KioskFloodAlarm.vue`, `subscribe()` users), no backend change.
- Depends on `recover-unresponsive-page` (error shape with `cancelled` and `status`); archive that change first.
