## Why

Four points from daily use of the kiosk. Leaving the house does not stop the music. After an evening with solo rooms, every room has to be put back into the main group and turned down by hand. The weather panel has been stale since 18:45 on 2026-12-22. The heat pump card on "Fenster / Klima" turns red after a while although the heat pump is online, until the tab is opened again.

## What Changes

- **"Alle WEG" stops the music** in the whole house at once: main group, solo rooms and web players. The server does it, so the wall switch at the entrance works like the kiosk tile.
- **New button "Alle zusammen"** in the audio tool bar of the plan: puts every reachable room back into the main group and sets each room to its base volume (Wohn-Esszimmer 30, Keller/Hauptraum 30, Klo 12, big box 20, small box 16). If the main group was playing, it is sent play afterwards, otherwise stop.
- **Base volume per room** is stored with the room on the server, so a new speaker needs no GUI change.
- **Weather**: the server waits longer for GeoSphere, tries once more, and logs a timeout as a timeout. The outage of 2026-12-22 itself is on GeoSphere's side (no answer within 40 s, HTTP 500/503) and ends only when GeoSphere answers again.
- **Dead live connection is noticed**: the server sends a sign of life every 15 s; when it stays away for 45 s, the page reconnects by itself and shows the red page until it is connected again. Today a silently dead connection goes unnoticed: the plan keeps showing old values, and only the heat pump card turns red.
- **All device cards tell the truth about "offline"**: they are judged by the clock, not only when an update arrives. A red heat pump card names its reason.
- **Server**: closes a gap in the live updates where a newly opened page can miss all updates of an appliance when another page leaves it at the same moment.

## Capabilities

### New Capabilities

- `audio-regroup`: one action that brings every room back into the main group at its base volume, and the button for it
- `away-music-stop`: "Alle WEG" stops all music in the house

### Modified Capabilities

- `kiosk-audio-plan-popup`: the audio tool bar carries the action "Alle zusammen" beside the six audio tools
- `sse-transport-client`: a connection without a sign of life is replaced
- `floorplan-live-updates`: offline is judged by the clock for every appliance on the plan
- `kiosk-heat-pump-floorplan`: the red card names its reason
- `kiosk-weather-panel`: the observation survives a slow source

## Impact

- **GUI**: `PlanToolBar.vue`, `planTools.ts`, `audioService.ts`, `store/rest.ts`, `sseClient.ts`, `Floorplan.vue`, `heatPump.ts`, translations de/en.
- **Server** (`java-overmind-server`, separate OpenSpec change there): `audioRoom` gets the column `homeVolume`; new route `POST /audio/regroup`; stop on away in `IntrusionAlarmService`; `ZamgService`; `SseManager`; `TransportRegistry`.
- **Order**: server first, then GUI. An older GUI keeps working with the new server.
- **Data**: base volumes are entered once for the nine rooms with a speaker (production write, needs Gerald's go-ahead).
