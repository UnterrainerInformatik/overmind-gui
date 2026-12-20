## ADDED Requirements

### Requirement: Volume slider colours

The bar's volume slider SHALL use the same colours as the sliders of the balance panel: `#4FC3F7`
for the filled part and the thumb, and a track of `rgba(255,255,255,0.35)`. The number below the
slider SHALL be shown at full text opacity.

#### Scenario: Slider colours
- **WHEN** the user opens the bar's volume menu
- **THEN** the slider's filled part and thumb are `rgb(79, 195, 247)`
- **AND** its unfilled track is white at 35 % opacity

## REMOVED Requirements

### Requirement: Volume slider contrast

**Reason**: It gave the slider colours per theme; the light theme is removed (`design-tokens`,
"Dark theme only").
**Migration**: The dark values live on in "Volume slider colours"; nothing to do for users.
