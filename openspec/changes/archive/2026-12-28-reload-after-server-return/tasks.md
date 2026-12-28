## 1. Reproduce

- [x] 1.1 Puppeteer, backend mocked: plan open, every call aborted, page reloads into the outage, calls answered again;
      confirm that the plan stays empty, and that the SSE client connects again
- [x] 1.2 Read in the server's code whether `/health` can answer before the other endpoints do (design, risks)

## 2. Recovery module

- [x] 2.1 `src/utils/connectionRecovery.ts`: `startedWithoutServer` (D2), asking `/health` while the hint is shown (D3),
      reload in step 1 (D4), distance between reloads (D5); update the comment on the ladder
- [x] 2.2 `src/main.ts`: pass the timers (D6)
- [x] 2.3 Unit tests with a fake clock: every scenario of the new requirement, no two `/health` requests at once,
      storage blocked; the existing tests still hold
- [x] 2.4 `hasAnswer()` in `loadError.ts`, used by `axiosUtils.ts`: a network error counts as a stall (D7); unit test

## 3. Checks

- [x] 3.1 Unit tests, `npm run lint`, build
- [x] 3.2 Puppeteer, backend mocked: the run of 1.1 now ends with a filled plan and exactly one more reload; the same
      on the overview; a page loaded before the outage does not reload on the return
- [x] 3.3 `impeccable shot` of the plan with the hint at 1024x600, 390x844 and 1920x1080, and `impeccable detect`
      (the shots with the hint by Puppeteer: `impeccable shot` caught the page in its reload; the detector found nothing)

## 4. Live check (with Gerald)

- [x] 4.1 At the next restart of the server: a wall panel and the desktop show the filled plan again without a tap
