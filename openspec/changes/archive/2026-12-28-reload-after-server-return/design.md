## Context

`connectionRecovery.ts` runs the ladder restart, reload, hint; everything it touches is injected. `reportStall()` and
`reportSuccess()` come from `axiosUtils.appendErrorCatcher`; `checkHealth()` does not pass through it.

What happened, from the console log and the code; steps 2 and 3 reproduced with the old code in Puppeteer (task 1.1):

1. Calls failed without a readable answer (404 and 502 of the proxy, without CORS headers). The page was loaded anew
   during the outage; whether by itself after a time limit or by hand, the log does not tell.
2. The new page got 502 for everything. `Floorplan.vue` `mounted()` awaits `getAppliances()`, which threw; the rest of
   `mounted()`, with the registration of the live transports, never ran.
3. The recovery did not start, not even with the hint: axios 0.27.2 passes the request as `response` of a network error
   (`lib/adapters/xhr.js`), so `!err.response` was never true for one (D7). With the hint, a success would only clear it.

The SSE client reconnects every 3 s by itself, but without registered transports that does not fill the plan. It logs a
successful connection only in debug mode, so a missing line in the console says nothing about it.

## Goals / Non-Goals

**Goals:**
- A page that started without the server ends up complete without a tap, whichever page it is.
- No reload loop, and no reload of a page that has its content.

**Non-Goals:**
- No retry inside the single pages.
- No repair of a page whose first load failed only in part (some calls had succeeded before the outage).
- No change of the SSE client.

## Decisions

### D1 Reload the page instead of retrying in `Floorplan.vue`

Every page loads its data on opening, each in its own way. One reload in the recovery module covers all of them.
Alternative: a retry loop around `getAppliances()`. Rejected: it repairs one page only.

### D2 "Started without the server" = a stall before the first success

The module remembers whether a REST call has succeeded since the page was loaded. A stall before that sets
`startedWithoutServer`; it stays set until the page reloads, also when a later call succeeds.
Alternative: reload whenever the hint is shown and the server returns. Rejected: the hint also appears on a page that has
its content, when a second outage follows within 5 minutes.

### D3 The return is found by asking `/health`

While the hint is shown on such a page, `/health` is asked every 5 s, one request at a time. The first answer reloads.
Alternative: wait for the next successful call. Rejected: a page without polling never makes one.

### D4 Server back at once

When `/health` already answers in step 1 on such a page, it reloads instead of showing "renewed". If a reload on return
took place less than 5 minutes ago, "renewed" is shown as today: a single call that always fails without an answer must not
reload the page for ever.

### D5 Distance between reloads

The time of the reload on return is kept in `sessionStorage` under its own key, `overmind.returnReloadAt`. After a failed
`/health` (D3) the next one comes at the earliest 60 s later; if the server returns sooner, the page waits for the rest and
asks `/health` once more before it reloads. The 5 minute guard of step 2 is not touched and does not block this reload.

### D6 Timers are injected

`setTimer` joins the injected functions, so that the unit tests run with a fake clock.

### D7 A response with status 0 is no answer

`hasAnswer()` in `loadError.ts` replaces the checks for `err.response` in `axiosUtils.ts` and `kindOfRequestError()`. The
lists now say "offline" for a network error, and the SSE client counts such a failure of a register call as temporary.
Alternative: a newer axios. Rejected here: a change of its own, with effects on every call.

## Risks / Trade-offs

- [The recovery runs more often than before, because network errors now count] → this is what `connection-recovery`
  demands; a page with its content now also reloads once when a call fails in an outage. A single endpoint that never
  answers readably while `/health` does would show "renewed" at every call.

- [`/health` answers before the other endpoints do] → hardly possible (task 1.2, read in the code): the port opens before the routes are
  registered, but until then `/health` answers 404 too; the CRUD routes (appliances, plans) come before `/health`, the
  others within the same loop. A page loaded in the moment before gets a readable 404 for everything, which is no stall;
  it would stay empty. Accepted: that moment is short.
- [Many panels reload at the same moment] → each asks at its own rhythm, so they spread over about 5 s.
- [Storage blocked] → the distance is lost for this tab, as with the existing guard.
