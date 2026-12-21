# kiosk-system-popup Specification

## Purpose
Gives the installation one place that tells which versions run, whether server and live connection
work and which language is set, and that holds the global action to reload the appliances.

## Requirements

### Requirement: System content

The System popup of the kiosk and the classic System page SHALL show the same content: the version
of the GUI; the server's modules with version and build time, the build time in the device's local time and in the notation of `locale-formatting` ("20.12.2026 16:13"), never as a raw ISO text; whether the server answers, with the
time of its last answer, checked again at least every 10 seconds while the content is shown;
whether the live connection is established; and the language of the app with a control to change
it. A state SHALL be told by a word and a symbol, not by colour alone. When the versions of the
server cannot be read, their place SHALL show the error state of `list-states`.

#### Scenario: Everything works
- **WHEN** the System popup is opened while server and live connection work
- **THEN** it shows the GUI version, the server modules with their versions, "Server antwortet" with a time and that the live connection is established

#### Scenario: Server stops answering
- **WHEN** the server stops answering while the popup is open
- **THEN** within 15 seconds the popup says that the server does not answer and since when

#### Scenario: Live connection lost
- **WHEN** the live connection is lost
- **THEN** the popup says that the live connection is not established

#### Scenario: Change the language
- **WHEN** the user chooses English in the popup
- **THEN** the texts of the popup and of the page change to English and the choice is kept after a reload

#### Scenario: Classic page
- **WHEN** the classic System page is opened
- **THEN** it shows the same content as the popup

#### Scenario: Build time in local time
- **WHEN** a module reports the build time `2026-12-20T15:13:46Z` and the device is in Vienna
- **THEN** the popup shows "gebaut 20.12.2026 16:13"

#### Scenario: Build time not readable
- **WHEN** a module reports no build time or one that cannot be read as a time
- **THEN** its row shows the version without a build time

### Requirement: Reload the appliances

The System content SHALL hold the action "Geräte neu laden". Using it SHALL ask for confirmation
first and say what it does. After confirming, the control SHALL be disabled until the server has
answered, and the result SHALL be shown as a sentence with a symbol: that the appliances were
reloaded, or that it failed and why.

#### Scenario: Cancelled
- **WHEN** the user taps "Geräte neu laden" and then cancels the confirmation
- **THEN** nothing is sent to the server

#### Scenario: Success
- **WHEN** the user confirms and the server answers with success
- **THEN** the content says that the appliances were reloaded

#### Scenario: Failure
- **WHEN** the user confirms and the call fails
- **THEN** the content says that it failed, with the reason, and the control can be used again

### Requirement: Layout of the System content

From 600 px width up the System content SHALL stand in two columns: the state of server and live
connection, the language and the action "Geräte neu laden" in the first, the versions in the
second. Below 600 px it SHALL be one column in that order. Each part SHALL stand under a section
heading in the form of the overview's section headings ("Häufig"). A version number SHALL be
16 px in the high text colour, right of its module's name; the build time SHALL stand below the
name in the medium text colour. At 1024 x 600 px the state SHALL be visible without scrolling.

#### Scenario: Tablet
- **WHEN** the System popup is open at 1024 x 600 px
- **THEN** "Zustand" and "Versionen" stand side by side and the state of server and live connection is visible without scrolling

#### Scenario: Phone
- **WHEN** the System popup is open at 390 x 844 px
- **THEN** the content is one column, the state first, without sideways scrolling

#### Scenario: Version number
- **WHEN** the versions are shown
- **THEN** each version number is 16 px in the high text colour
