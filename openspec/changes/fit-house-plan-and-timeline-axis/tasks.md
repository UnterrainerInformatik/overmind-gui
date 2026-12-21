## 1. Region Haus fits the height

- [ ] 1.1 `Floorplan.vue` `reCompose()`: from 600 px content width on, cap `imgWidth` at `(availHeight - statusHeight) * fullImgWidth / fullImgHeight` and centre the region Haus's box (design D1); verify in suite `kiosk-audio-plan-popup` that "Kiosk tablet: nothing scrolls" passes at 1024x600
- [ ] 1.2 Keep the status slot's `max-width` at the uncapped plan width and re-run `reCompose()` when the status slot's height changes (design D2); verify in the suite that the box size is the same 1 s after the chip row appeared as 2 s after, and that the stream chips end above the audio bar's top
- [ ] 1.3 Add checks to `kiosk-audio-plan-popup`: the Audio tool with room chips at 1020x590 does not scroll; a chip row added by an audio-state event scales the plan down without a reload; verify both pass
- [ ] 1.4 Verify that the lights tool at 1024x600 keeps its plan 12 px from both edges and that floors below 600 px are unchanged; run the suites `kiosk-light-and-sound`, `phone-and-small-screens` and `floorplan-second-area`, all green

## 2. Timeline measures its strip

- [ ] 2.1 `EventsTimeline.vue`: a ResizeObserver on `$el` instead of the `window` resize listener, disconnected in `beforeDestroy`; fall back to the resize listener plus a `$nextTick` measurement without ResizeObserver (design D3); verify in suite `events-timeline` that 6.6 "the measured axis height is the strip's own" passes on a direct load of `/app/kioskpersonenevents`
- [ ] 2.2 Add checks to `events-timeline`: a direct load of `/app/kioskpersonenarchiv` measures the strip's own height; changing the strip's height without a window resize (e.g. setting `--kiosk-header-height`) re-measures it; verify both pass

## 3. Whole change

- [ ] 3.1 Run `npm run lint`, the unit tests and `npm run build`; all pass
- [ ] 3.2 Run every suite of the verification harness; all green apart from known timing flakes, which are re-run once
- [ ] 3.3 User: on a kiosk tablet, open the Audio tool from the bar: nothing scrolls, the plan, the chips and the audio bar are all visible; open the events page and reload it: the time axis looks right
