## Why

After a restart of the overmind server on 2026-12-28 the plan "Fenster / Klima" stayed empty until Gerald reloaded the
page by hand. The page had reloaded itself as intended, but the reload fell into the outage: the plan loads its
appliances once when it opens, that failed, and nothing tries again. When the server is back only the hint disappears.
A wall panel has nobody who reloads it, so it would stay empty.

## What Changes

- A page that was loaded while the server was away, so that no REST call has succeeded yet, watches for the server and
  reloads itself once when it answers again.
- This also holds when the server comes back between the first failed call and the check of `/health`: the page then
  reloads instead of only saying that the connection was renewed.
- Such reloads are at least one minute apart.
- A network error starts the recovery at all, as the spec already demands. Until now only a time limit did, because
  axios marks a network error as if the server had answered.
- A page that had loaded before the outage behaves as today: it keeps its content and does not reload on the return.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `connection-recovery`: new requirement for the reload on the server's return; steps 1 and 3 name it as an exception

## Impact

- `src/utils/connectionRecovery.ts` and `tests/unit/connectionRecovery.test.js`
- `src/utils/loadError.ts`, `src/utils/axiosUtils.ts` (network errors told apart from answers)
- `src/main.ts` (timers for the module)
- All pages profit, no page is changed; no change of the server's interface
