# kiosk-light-and-sound Specification

## Purpose

Keeps the kiosk lights floor plan focused on lights: its overview tile is named "Licht" and the plan
draws no audio controls, since sound is controlled in the audio plan popup
(capability `kiosk-audio-plan-popup`).

## Requirements

### Requirement: The lights tile is named "Licht" and the lights plan has no audio

The overview navigation tile for the lights SHALL read "Licht" (de-AT) and "Lights" (en-US) and
SHALL open the plan page with the tool Licht; the address `/app/kiosklights` SHALL keep opening
it. With the tool Licht active the plan SHALL draw no audio controls; sound is shown and operated
with the tool Audio of the same plan (capability `kiosk-audio-plan-popup`).

#### Scenario: Tile label and route
- **WHEN** the user opens the kiosk overview in German
- **THEN** a navigation tile reads "Licht"
- **AND** tapping it opens the plan page with the tool Licht

#### Scenario: Old address
- **WHEN** `/app/kiosklights` is opened
- **THEN** the plan page is shown with the tool Licht

#### Scenario: No audio on the lights plan
- **WHEN** the tool Licht is active and the audio state lists rooms
- **THEN** no audio room and no audio button is drawn and every light icon works as before
