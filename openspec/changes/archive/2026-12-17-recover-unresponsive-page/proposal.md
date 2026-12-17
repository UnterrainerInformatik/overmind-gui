## Why

After an update (of the overmind server or of this GUI) the tablets keep showing the page and still animate taps, but nothing happens until someone reloads the page by hand. Two causes fit that picture:

- **Server update:** REST calls have no timeout. A call that goes out over a connection that died with the old server never answers. The browser has only a few connections per host, so a handful of such calls blocks every later call too: taps show their ripple, but the switch command or the data never arrives.
- **GUI update:** every page is loaded on demand. After a deploy the old page files are gone, and the web server answers a missing file with `index.html`. Navigating to a page the tablet had not opened yet fails without any message, so the tap does nothing.

The kiosk tablets hang on walls without anyone watching them, so the page has to get out of this state on its own.

## What Changes

- The page detects that it is stuck. That is the case when a REST call gets no answer within a time limit or fails without any answer from the server, or when a page file cannot be loaded. An HTTP error answer from the server (4xx/5xx) does not count: the server is reachable.
- Recovery runs as a ladder, one step after the other, and stops at the first step that helps:
  1. **Restart the REST client:** cancel every request still in flight, continue with a fresh client and reconnect the live connection (SSE). Then the page checks whether the server answers. If it does, it is recovered, and a short note asks the user to tap again.
  2. **Reload the page** if the server still does not answer after step 1. A page file that cannot be loaded after a GUI update skips step 1, because a new REST client cannot fetch new page code; the reload goes straight to the page the user wanted.
  3. **Show a hint** if the page is stuck again shortly after an automatic reload. The hint stays until a REST call succeeds again and offers a "reload" button. The page does not reload on its own again, so it cannot get into a reload loop.
- The stuck action is not repeated automatically: a switch command must not be sent twice without the user's intent.
- Calls that take long on purpose (camera, node and stream tests, the appliance reload) get a longer time limit, so they do not count as stuck.

## Capabilities

### New Capabilities
- `connection-recovery`: Detects a page that no longer reaches the server or cannot load its page files, and recovers it step by step: restart the REST client, then reload the page, then show a hint.

### Modified Capabilities
<!-- none: the SSE red border (sse-connection-indicator) and the SSE reconnect on wake stay as they are -->

## Impact

- `src/utils/axiosUtils.ts`: own axios instance with a time limit and cancellation, replaceable at runtime; reports stalls.
- `src/utils/sseClient.ts`: register/deregister calls go through the same client, so they get the time limit too.
- New recovery module (ladder, reload guard in `sessionStorage`, health check against `/health`).
- `src/router/index.ts`: `router.onError` for page files that fail to load.
- `src/App.vue`: note after a successful step 1, hint with a reload button for step 3.
- `src/utils/webservices/camerasService.ts`, `systemService.ts`: longer time limit for long-running calls.
- `src/locales/de-AT.json`, `en-US.json`: texts for the note and the hint.
- Applies to every view, kiosk and non-kiosk, on tablet, mobile and PC. No backend change.
