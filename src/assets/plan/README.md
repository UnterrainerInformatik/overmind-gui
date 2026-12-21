# Site map and minimap

Generated files, do not edit by hand. The generator lives outside the repo:
`/mnt/data/nextcloud/projects/grundstuecksplan/generate.py`.

| File | Size (px) | Use |
|---|---|---|
| `site.png` | 1276 x 1037 | Site map: both plots, ground floor at its place, basement and first floor as insets |
| `site@2x.png` | 2552 x 2074 | Same, for `srcset` 2x |
| `minimap.png` | 320 x 261 | Site map without lettering, bold lines, for the minimap in the page header (60 x 48, 108 x 88 px in the plan page's high header) |
| `minimap@2x.png` | 640 x 521 | Same, for `srcset` 2x |

All plan positions with the sheet mark `G` are image pixels of `site.png` (1x). The house plan is
`../plan.png` (1276 x 464).

The rectangles in `src/utils/planGeometry.ts` (`FLOORS[].site`, `REGIONS`) belong to these images.
When the images are generated anew with another layout, update those rectangles in the same commit
and run `npm run test:unit`.
