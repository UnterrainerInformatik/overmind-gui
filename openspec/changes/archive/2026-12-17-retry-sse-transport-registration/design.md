## Context

- `SseClient.registerOnServer(record)` (`src/lib/sse-client/sseClient.ts`) posts the registration once. On any error it logs a warning and calls `record.initialReject` once; `record.transportId` stays `null`. The handle is registered again only in `onConnected()`, which runs for a new `connected` event.
- `reconnectNow()` leaves a connection alone that is open and was active within 15 s. The client restart of `recover-unresponsive-page` (`axiosUtils.restart()` + `reconnectNow()`) therefore cancels an in-flight register call while the SSE connection survives: the handle stays without a server-side transport.
- After `recover-unresponsive-page`, `httpPost` is `axiosUtils.rawPost`. Its errors carry `cancelled: true` for a cancelled call and `status`: the HTTP status as a number when there was an answer, otherwise the axios error object.
- Callers: `subscribe()` (many dialogs and panels) turns a rejection into `sub.error`; `KioskFloodAlarm` forgets its key and tries again on its next 60 s load; `Floorplan.vue` `await`s and loses the handle on a rejection.
- The library must not import axios or Vue (spec requirement "Library has no hard framework imports").

## Goals / Non-Goals

**Goals:**
- A handle whose registration failed for a temporary reason gets registered again on its own, without a page reload and without a new SSE connection.
- Callers notice nothing of a failure that heals itself.
- No duplicate server-side transports caused by the retry.

**Non-Goals:**
- No retry of deregister calls (the server cleans up transports of a closed connection).
- No change to the reconnect backoff of the `EventSource` or to `reconnectNow()`.
- No cleanup of a transport the server created although the client never saw the answer (time limit hit after the server had registered it); see Risks.
- No change to the callers.

## Decisions

### 1. The integration decides what is temporary

New optional `SseClientConfig` fields:
- `isRetryableRegisterError?: (err: unknown) => boolean`, default: absent → nothing is retried (today's behaviour).
- `registerRetryBaseDelayMs?: number` (default 1000) and `registerRetryMaxDelayMs?: number` (default 30000), mainly so the tests can run fast.

The wrapper `src/utils/sseClient.ts` supplies:
```ts
err => !!err && (err.cancelled === true || typeof err.status !== 'number' || [502, 503, 504].includes(err.status))
```
*Alternative:* let the library inspect `err.response`. Rejected: that is axios knowledge inside the library.
500 stays final on purpose: the existing spec scenario uses a 500 as the example of a failed registration, and a 500 from the overmind server is a bug rather than a restart. nginx answers 502/504 while the backend is down.

### 2. Retry state on the handle record

`HandleRecord` gets `registerGeneration: number`, `retryTimer`, `retryAttempt: number`.

- `registerOnServer(record)` increments `registerGeneration`, remembers `gen` and the `connectionId` it posts with. After the `await` it drops the result if `gen !== record.registerGeneration`, the handle is no longer in `handles`, or `connectionId` changed. This is the guard for "late answer of a superseded attempt".
- On error: if the result is still current and `isRetryableRegisterError(err)`, schedule `retryTimer` with `min(base * 2^retryAttempt, max)`, increment `retryAttempt`, and do **not** call `initialReject`. Otherwise reject as today.
- On success: `retryAttempt = 0`.
- The timer callback re-checks `handles.has(id)` and `connectionId` and calls `registerOnServer(record)`.

### 3. Stopping the retries

A helper `cancelRetry(record)` clears the timer and resets `retryAttempt`. It is called:
- in `unregisterTransport()`,
- in `subscribe().close()` while the registration is still pending: today `close()` only unregisters once `record.handle` is set, which happens when the Promise resolves. During retries it stays pending, so `subscribe()` keeps the handle record it created (internal `registerTransportInternal` returning `{ handle, promise }`, or the handle id stored on the `SubscriptionRecord` right away) and `close()` unregisters it directly. The later `.then()` already unregisters a handle whose subscription is closed, so this stays race-safe,
- in `onConnected()` for every handle before it re-registers them (bumping `registerGeneration` there also makes in-flight old attempts stale),
- in `onerror` / `destroyConnection()` for every handle, because without a `connectionId` there is nothing to retry on; the next `connected` event takes over.

### 4. Interaction with the connection recovery

A retry that runs into the 10 s time limit counts as a stall in `axiosUtils` and starts the recovery ladder again. That is intended: a register call without an answer is the same symptom as any other call without an answer, and the ladder coalesces and guards against reload loops. The 1 s first pause means the retry after a restart goes out over the fresh client.

## Risks / Trade-offs

- [Server registered the transport, the answer was lost (time limit)] → the retry creates a second transport on the same connection; updates for the first one carry an unknown `transportId` and end up in `pendingInitialUpdates` (one entry per orphan id, overwritten, not growing). They stop when the connection closes. Acceptable; a deregister would need the lost id.
- [Server permanently answers 503 for one selection] → retries every 30 s for as long as the page lives. Cheap (one small POST), and it heals as soon as the server is fine.
- [Floorplan `await`s a Promise that now stays pending longer] → `mounted` finishes later; the floorplan is already drawn before the `await`, only the debug log and the activity indicator wait. Same as today while the initial update is outstanding.

## Migration Plan

GUI only. Implement after `recover-unresponsive-page` is archived (it provides the error shape). Rollback = revert. Testing: unit tests of the library with a fake `EventSource` and a scripted `httpPost`; browser check in headless Puppeteer with all backend requests mocked: the register call hangs once while SSE is healthy → after the client restart a second register goes out and updates arrive.
