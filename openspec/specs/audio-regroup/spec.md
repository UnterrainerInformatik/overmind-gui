# audio-regroup Specification

## Purpose
Brings the house's audio back to its normal state with one tap: every reachable room in the main group, each at its own base volume, and the group either playing on or silent.

## Requirements

### Requirement: Base volume per room

Each audio room SHALL have an optional base volume from 0 to 100, stored on the server and editable with the room's other settings. A value outside 0..100 SHALL be refused. A change SHALL take effect without a restart.

#### Scenario: Base volume set
- **WHEN** the base volume of "Klo" is set to 12
- **THEN** the next regroup SHALL set "Klo" to 12

#### Scenario: Out of range
- **WHEN** a base volume of 120 is sent
- **THEN** the server SHALL refuse it and keep the old value

### Requirement: Regroup brings every room back

The regroup action SHALL put every available room that is not in the main group back into it and SHALL set every available room to its base volume, including rooms that were in the group already. A room without a base volume SHALL keep its volume. The balance between the speakers of a room SHALL be kept. Manual mutes, light mutes, light links and EQ SHALL NOT be changed. An unavailable room SHALL be skipped and SHALL NOT stop the others. Web players SHALL NOT be touched.

#### Scenario: Two rooms play solo
- **WHEN** "Zimmer Alex" is solo at 39, "Zimmer Stefan" is solo at 50, both have base volume 20, and the action runs
- **THEN** both SHALL be in the main group at 20

#### Scenario: Grouped room is levelled
- **WHEN** "Klo" is in the main group at 26 with base volume 12 and the action runs
- **THEN** "Klo" SHALL be at 12

#### Scenario: Speaker without power
- **WHEN** the speaker of "Bad" is unavailable and the action runs
- **THEN** all other rooms SHALL be regrouped and levelled, and the answer SHALL name "Bad" as skipped with a reason

#### Scenario: Muted room
- **WHEN** "Keller/Vorraum" is muted because its lights are off and the action runs
- **THEN** it SHALL be in the main group, SHALL stay muted, and SHALL have its base volume once it is unmuted

#### Scenario: Balance kept
- **WHEN** Wohn-Esszimmer has base volume 30 and its left speaker is set 3 below the loudest, and the action runs
- **THEN** the loudest speaker SHALL be at 30 and the left one at 27

### Requirement: Playback after regrouping

If the main group was playing when the action started, the main group SHALL be sent play after the rooms were added and levelled. Otherwise it SHALL be sent stop.

#### Scenario: Main group plays
- **WHEN** the main group is playing and the action runs
- **THEN** every regrouped room that is not muted SHALL play the main group's music

#### Scenario: Main group is silent, a room plays solo
- **WHEN** the main group is not playing, "Zimmer Alex" plays solo and the action runs
- **THEN** "Zimmer Alex" SHALL be in the main group and the house SHALL be silent

### Requirement: One regroup at a time

While the action runs, a second request SHALL be refused without a change. When Music Assistant is not reachable, the action SHALL fail without a change.

#### Scenario: Two tablets
- **WHEN** the action is started on a second device while it still runs
- **THEN** the second request SHALL be refused and the first SHALL finish

### Requirement: Button for the action

The audio tool bar SHALL offer the action "Alle zusammen" (en "All together"). A tap SHALL start it at once, without a question, and SHALL NOT change the active audio tool. While it runs, the button SHALL be disabled and SHALL show that it is working. It SHALL be disabled while no audio state is available. When rooms were skipped, one message SHALL name them; when the action fails, one error message SHALL be shown.

#### Scenario: Tap
- **WHEN** the tool Volume is active and the user taps "Alle zusammen"
- **THEN** exactly one regroup request is sent and Volume stays active

#### Scenario: Second tap
- **WHEN** the user taps the button again before the answer has arrived
- **THEN** no second request is sent

#### Scenario: Room skipped
- **WHEN** the answer names "Bad" as skipped
- **THEN** one message says that "Bad" could not be reached
