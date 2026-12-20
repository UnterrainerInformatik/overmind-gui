# kiosk-audio-page Specification

## Purpose

Gives the kiosk a page to control music through the embedded Music Assistant web UI, signed in
without a login prompt, with a constant way back to the kiosk overview.

## Requirements

### Requirement: Embedded Music Assistant UI

The kiosk audio page SHALL show the Music Assistant web UI from the configured Music Assistant URL,
filling the whole viewport below the back bar, on tablet, mobile and PC widths, without the page
itself scrolling.

#### Scenario: Page shows Music Assistant
- **WHEN** the user opens `/app/kioskaudio` and a Music Assistant URL is configured
- **THEN** the Music Assistant UI is shown in the area below the back bar and fills it

#### Scenario: No URL configured
- **WHEN** the user opens `/app/kioskaudio` and no Music Assistant URL is configured
- **THEN** the page shows a short notice that audio is not configured instead of an empty frame, and the back bar remains usable

### Requirement: Signed-in start without a login prompt

When a Music Assistant access token is configured, the kiosk audio page SHALL open Music Assistant
already authenticated with that token, so no login form is shown. When no token is configured, the
page SHALL open Music Assistant without a token and leave sign-in to Music Assistant.

#### Scenario: Token configured
- **WHEN** a valid Music Assistant token is configured and the user opens the audio page
- **THEN** Music Assistant appears signed in, without showing its login form

#### Scenario: No token configured
- **WHEN** no Music Assistant token is configured and the user opens the audio page
- **THEN** Music Assistant is shown with its own login form

### Requirement: Way back to the overview

The kiosk audio page SHALL show the kiosk page header with its back button above the embedded UI
at all times, independent of where the user navigates inside Music Assistant, and the back button
SHALL navigate to the kiosk overview. The page SHALL have no back control of its own, and the
embedded UI SHALL fill the area between the page header and the bottom edge of the viewport.

#### Scenario: Back after navigating inside Music Assistant
- **WHEN** the user has navigated to some page inside Music Assistant and taps the back button of the page header
- **THEN** the app navigates to `/app/kioskoverview`

#### Scenario: Embedded UI below the header
- **WHEN** the audio page is open at 1024 × 600 px
- **THEN** the embedded UI starts below the page header and ends at the bottom edge, without the page scrolling

### Requirement: Token stays out of source control and image

The Music Assistant token SHALL be supplied only at runtime by the deployment; it MUST NOT be
contained in the repository or in the published Docker image.

#### Scenario: Default build carries no token
- **WHEN** the app is built from the repository and run without a deployment-specific config
- **THEN** the served runtime config contains no Music Assistant token

### Requirement: Way to the playlist editor

The kiosk audio page SHALL show a "Playlists" button in its top bar, next to the back control,
that opens the full-screen playlist editor (capability `kiosk-playlist-editor`) on top of the page,
independent of where the user navigated inside Music Assistant. Closing the editor SHALL leave the
audio page and the embedded Music Assistant UI as they were.

#### Scenario: Open the playlist editor from the audio page
- **WHEN** the user taps the "Playlists" button on the kiosk audio page
- **THEN** the full-screen playlist editor opens on the playlist list

#### Scenario: Back to Music Assistant
- **WHEN** the user navigated to an album inside Music Assistant, opens the playlist editor and closes it again
- **THEN** the embedded Music Assistant UI still shows that album

### Requirement: Audio page in the settings menu

The kiosk settings menu (capability `kiosk-frame`) SHALL have an entry "Audio" that opens the
kiosk audio page. The kiosk overview SHALL show no "Audio" tile.

#### Scenario: Open the audio page from the settings menu
- **WHEN** the user opens the settings menu on any kiosk page and taps "Audio"
- **THEN** the app navigates to `/app/kioskaudio`

#### Scenario: No tile
- **WHEN** the kiosk overview is open
- **THEN** no navigation tile "Audio" is shown
