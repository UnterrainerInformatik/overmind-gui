## 1. Library

- [x] 1.1 `src/lib/sse-client/types.ts`: optional `isRetryableRegisterError`, `registerRetryBaseDelayMs` (1000), `registerRetryMaxDelayMs` (30000) in `SseClientConfig`
- [x] 1.2 `sseClient.ts`: `HandleRecord` gets `registerGeneration`, `retryTimer`, `retryAttempt`; `registerOnServer` drops superseded results (generation, handle gone, `connectionId` changed)
- [x] 1.3 Temporary failure → schedule retry with doubling pause up to the cap, no `initialReject`; final failure → reject as today; success → reset `retryAttempt`
- [x] 1.4 `cancelRetry` in `unregisterTransport`, `onConnected` (before re-registering) and when the connection drops (`onerror` / `destroyConnection`)
- [x] 1.5 `subscribe()`: know the handle before the Promise resolves, so that `close()` during pending retries unregisters it (and stops the retries)
- [x] 1.6 `src/lib/sse-client/README.md`: document the new config fields

## 2. Wrapper

- [x] 2.1 `src/utils/sseClient.ts`: `isRetryableRegisterError` = `err.cancelled`, no numeric `status`, or 502/503/504

## 3. Tests

- [x] 3.1 Unit tests `tests/unit/sseRegisterRetry.test.js` (fake `EventSource`, scripted `httpPost`, short delays): cancelled → retried and resolves; 503 ×3 → pauses 1/2/4 ×base, then success; pause capped; 400 → reject, no retry; unregister during wait → no further call; `subscribe().close()` during wait → no further call; new `connected` during wait → one registration with the new id, old retry dropped; late answer of a superseded attempt ignored; no hook → no retry (old behaviour); `subscribe` → `sub.error` stays `null` across a temporary failure
- [x] 3.2 `npm run lint` without errors, `npm run build` passes, unit tests green
- [x] 3.3 Headless Puppeteer against `npm run serve` with ALL backend requests mocked: SSE healthy, one register call hangs, client restart (stall of another call) → a second register goes out, a mocked `transport-update` reaches the page
