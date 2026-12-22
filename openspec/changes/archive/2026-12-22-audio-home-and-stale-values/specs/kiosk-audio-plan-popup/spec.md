## MODIFIED Requirements

### Requirement: The active tool decides what a room does

The audio tool bar SHALL offer Group, Volume, Light, Mute, Balance and EQ, in that order
after the back arrow, exactly one active at a time and marked clearly. Tapping a room SHALL do
what the active audio tool does; switching audio tools SHALL send nothing. The audio tools SHALL
fit without horizontal scrolling at every width from 360 px up. After the six tools, set apart by a
line, the bar SHALL carry the action "Alle zusammen" (capability `audio-regroup`); it is no tool and
SHALL never be marked as active. From 768 px up it SHALL fit without horizontal scrolling as well;
below that it MAY be reached by scrolling the bar.

#### Scenario: Six tools on a phone
- **WHEN** the Audio tool is shown at 360 px width
- **THEN** the back arrow and all six audio tools fit as icons without horizontal scrolling

#### Scenario: Six tools on a tablet in portrait
- **WHEN** the Audio tool is shown at 768 px width
- **THEN** the back arrow and all six audio tools fit without horizontal scrolling

#### Scenario: Action beside the tools
- **WHEN** the Audio tool is shown at 1024 px width
- **THEN** the back arrow, the six audio tools and "Alle zusammen" are visible without scrolling

#### Scenario: Action on a phone
- **WHEN** the Audio tool is shown at 360 px width and "Alle zusammen" does not fit
- **THEN** the six tools are visible, the bar's right edge fades, and the action is reached by scrolling the bar

### Requirement: Audio is a tool of the plan

Audio SHALL be a tool of the kiosk plan page (capability `kiosk-plan-tools`), not a popup. Choosing
the tool Audio, or tapping the audio bar's target selector on any kiosk page, SHALL show the plan
with the tool bar replaced by the six audio tools and the action "Alle zusammen", preceded by a back arrow. Chosen inside the
plan, Audio SHALL keep the view shown; opened from another page it SHALL show the region Haus, or
the ground floor on a narrow screen. In the region Haus the audio rooms SHALL be drawn on the three
floors, and under the map SHALL stand the row of room chips, if any, and the row of stream chips.
At 1024 × 600 px tool bar, the whole house plan and both rows SHALL be visible between info bar
and audio bar without scrolling. Each time the Audio tool is entered, the audio tool Group
SHALL be active. An error message SHALL NOT leave the Audio tool.

#### Scenario: Kiosk tablet
- **WHEN** the Audio tool shows the region Haus at 1024 × 600 px
- **THEN** the audio tools, the whole house plan and the stream chips are visible without scrolling, and the audio bar is below them

#### Scenario: From the tool bar
- **WHEN** the tool Licht shows the region Haus and the user taps the tool "Audio"
- **THEN** the same plan shows the audio rooms and the tool bar shows the back arrow and the six audio tools

#### Scenario: From the audio bar
- **WHEN** the Personen page is open and the user taps the target selector of the audio bar
- **THEN** the plan opens in the Audio tool with the region Haus

#### Scenario: Entered on Group
- **WHEN** the user leaves the Audio tool with the audio tool Volume active and enters it again
- **THEN** the audio tool Group is active

#### Scenario: Error message
- **WHEN** an error message is shown in the Audio tool and the user taps the message
- **THEN** the Audio tool stays as it is
