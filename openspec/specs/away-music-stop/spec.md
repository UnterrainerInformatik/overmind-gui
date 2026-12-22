# away-music-stop Specification

## Purpose
Makes sure that no music plays in an empty house: setting the house to away stops every stream, no matter how away was set.

## Requirements

### Requirement: Music stops when the house is set to away

When the house changes from not away to away ("Alle WEG"), playback of the main group, of every solo room and of every web player SHALL be stopped at once, without waiting for the alarm to be armed. This SHALL work the same for the kiosk tile and the switch at the entrance, and without any kiosk page being open. Queues, volumes, mutes and group membership SHALL be kept.

#### Scenario: Switch at the entrance
- **WHEN** the main group plays and away is set with the switch at the entrance
- **THEN** the main group SHALL stop within 5 s

#### Scenario: Solo room
- **WHEN** "Zimmer Stefan" plays solo and away is set on the kiosk
- **THEN** "Zimmer Stefan" SHALL stop and SHALL still be solo with its queue

#### Scenario: Nothing plays
- **WHEN** no stream is playing and away is set
- **THEN** no error SHALL be reported

### Requirement: Only the change to away stops the music

Music SHALL NOT be stopped by a server start while the house is already away, by an edit of the away plan while it is on, or by ending away. Music started while the house is away SHALL keep playing. Coming home SHALL NOT start music.

#### Scenario: Server restarts while away
- **WHEN** the server starts while the house is away and music was started since
- **THEN** the music SHALL keep playing

#### Scenario: Away plan edited
- **WHEN** the away plan is edited while the house is away
- **THEN** nothing SHALL be stopped

#### Scenario: Coming home
- **WHEN** away ends
- **THEN** no music SHALL start

### Requirement: Away works without the audio system

When Music Assistant is not reachable at the change to away, the stop SHALL be skipped and logged, SHALL NOT be sent later, and SHALL NOT delay or prevent anything else that away does.

#### Scenario: Music Assistant is down
- **WHEN** away is set while Music Assistant is not connected
- **THEN** shutters, lights and alarm SHALL work as always, and music started after Music Assistant is back SHALL NOT be stopped
