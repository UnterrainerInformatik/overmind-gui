## Why

Repairing the browser suites on 2026-12-21 surfaced two layout faults that predate `phone-and-small-screens`:

- **The region Haus can scroll on the tablet.** The house plan is sized from the content width alone. When a tool puts more than the status row below it, the page grows past the audio bar. One example is the Audio tool with a row of room chips for rooms without an area. At 1024 x 600 the page is 615 px high and scrolls by 15 px, against `kiosk-site-plan` ("every view SHALL fit ... together with the status row") and `kiosk-audio-plan-popup` ("Kiosk tablet"). The real tablets have only about 1020 x 590 usable, so the margin there is smaller still.
- **The event timeline graduates a too-long axis after a direct load.** On a load or reload of the events or archive page, the timeline measures its strip once, before the kiosk frame has counted the info bar into the top inset. It then keeps 492 px for a strip that is 460 px high. It measures again only when the window is resized. The tick step and the thinning of tick labels are chosen for the wrong length, so on a crowded axis labels can come closer than the thinning allows. The automatic reload of connection recovery puts the page in this state as well.

## What Changes

- From 600 px width on, the region Haus is scaled down until the plan and everything the tool shows below it fit between the page header and the audio bar. This applies to every tool. The plan stays centred in the content area. Where it already fits, nothing changes. Below 600 px the floors stay apart and are sized by width as now.
- The event timeline chooses its scale and label thinning from the strip's current length. This holds on a direct load and whenever the strip's length changes, not only when the window is resized.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `kiosk-site-plan`: a new requirement makes the region Haus fit the height from 600 px width on, including the rows a tool adds below the plan.
- `kiosk-personen-events-timeline`: a new requirement says the scale follows the strip's real length, also after a direct load and when the bars change.

## Impact

- Code: `src/components/floorplan/Floorplan.vue` (sizing of the region Haus), `src/components/EventsTimeline.vue` (measuring the strip).
- Verification harness: suites `kiosk-audio-plan-popup` (check "Kiosk tablet: nothing scrolls") and `events-timeline` (check 6.6) turn green. Both gain a check at the real tablet size of 1020 x 590.
- No API or data change.
