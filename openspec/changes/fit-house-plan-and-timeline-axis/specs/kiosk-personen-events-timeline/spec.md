## ADDED Requirements

### Requirement: Scale follows the strip's real length

The tick step and the thinning of tick labels SHALL be chosen for the length the timeline strip has on screen. This SHALL also hold when the events page or the archive page is loaded directly or reloaded, and whenever the strip's length changes, for example because the info bar, the page header or the audio bar appears, disappears or changes height, or the window is resized.

#### Scenario: Direct load
- **WHEN** the events page is loaded directly at 1024 x 600 px with the info bar and the audio bar shown
- **THEN** the scale is chosen for the strip's own height (460 px), not for a longer one

#### Scenario: Reload by connection recovery
- **WHEN** connection recovery reloads the events page
- **THEN** the scale is chosen for the strip's own height

#### Scenario: Length changes without a resize
- **WHEN** the strip's height changes while the window size stays the same
- **THEN** the scale is chosen again for the new height
