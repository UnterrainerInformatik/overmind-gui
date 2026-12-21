## Context

**Plan.** `Floorplan.vue` sizes every view except the region Haus with `fitInto(rect, width, height)`, where `height = availHeight - statusHeight`:
- `availHeight` is measured in `reCompose()` as the room from the plan's top down to v-main's bottom padding.
- `statusHeight` is measured by a ResizeObserver on `.plan-status-slot`.

The region Haus (`view.id === 'house'`) returns `{ w: imgWidth, h: imgHeight }`, and `reCompose()` derives `imgWidth` from the width alone (`measured - measured / 30`). The status slot below it is limited to `max-width: boxWidth`.

**Timeline.** `EventsTimeline.vue` measures `$el.clientHeight` in `mounted()` and on `window` `resize`. The strip's CSS height is `calc(var(--app-height) - var(--kiosk-bottom-inset) - var(--kiosk-top-inset) - var(--kiosk-header-height))`. On a direct load App.vue sets `--kiosk-top-inset` from `$vuetify.application.bar`, which reaches its final value only after the info bar has registered, a tick after the page mounted.

## Goals / Non-Goals

**Goals:**
- The region Haus never makes the plan page scroll from 600 px width on, whatever the tool shows below the plan.
- The timeline graduates the length it really has, at all times.

**Non-Goals:**
- No change to the region Haus below 600 px. "Floors apart on narrow screens" stays as it is.
- No change to how the other views size themselves, and no change to the audio chip rows themselves.

## Decisions

### D1: Cap the region Haus by height in `reCompose()`

From 600 px content width on (`!plan.narrow`):

`imgWidth = min(widthDriven, (availHeight - statusHeight) * fullImgWidth / fullImgHeight)`

The box is centred with auto side margins, so the left and right margins stay equal ("Plan fits the content width"). `reCompose()` runs again when the status slot's height changes (the existing observer calls it after `measureStatus`). That is the moment a chip row appears or disappears.

- *Alternative: let v-main scroll and accept it.* Rejected: it contradicts two specs and the real tablets.
- *Alternative: shrink the chip rows.* Rejected: it is specific to the Audio tool and does not help other tools that may add rows.

### D2: The status slot keeps the uncapped width

The status slot's `max-width` stays the width-driven plan width, not the capped one. Otherwise a narrower plan would make the chips wrap. The status slot would then grow taller, the plan would shrink further, and the two would feed each other. Because the slot's width no longer depends on the cap, its height does not either, and one pass is stable.

### D3: The timeline measures with a ResizeObserver on its own element

A ResizeObserver on `$el` replaces the `window` `resize` listener. It fires once the strip has its final height after a direct load, and again whenever the info bar, page header or audio bar change the strip's length. The observer is disconnected in `beforeDestroy`. Without ResizeObserver, the component falls back to the old resize listener plus one measurement on `$nextTick`. The kiosk tablets have ResizeObserver; `KioskInfoBar.vue` already relies on it.

- *Alternative: measure again after `$nextTick` only.* Rejected: it fixes the load but not a bar appearing later.

## Risks / Trade-offs

- [A capped plan is slightly smaller on tall tool rows (about 3 % for the audio chip row at 1024 x 600)] → The cap applies only when the plan would not fit, which is the case the specs forbid. Lights at 1024 x 600 keeps its 12 px margins (scenario "Tablet" of "Plan fits the content width").
- [An observer loop between plan size and status height] → Prevented by D2. The suite checks that `reCompose` settles (the box size is stable after 1 s).
- [The timeline re-graduates while the user watches when a bar appears] → Intended: the scale must match the strip.
