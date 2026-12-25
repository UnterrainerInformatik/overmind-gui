## ADDED Requirements

### Requirement: Warnings light up the panel

When a message of severity warning or error appears, a wall panel SHALL end its screensaver and switch
its display on within 2 seconds, at any time of day and on every kiosk page, also when the bar shows
another message. The water alarm and the intrusion alarm SHALL keep the display lit until they are
withdrawn or confirmed; every other warning or error SHALL keep it lit until it is withdrawn or
confirmed, but at most 10 minutes. Afterwards the panel's own screensaver settings SHALL apply again.

A changed text of a message that is already active SHALL NOT start the time anew. Messages of severity
info and success SHALL NOT wake the panel. In a browser without the panel functions nothing SHALL happen
and no error SHALL occur.

#### Scenario: Water alarm at night
- **WHEN** the panel shows its black screensaver at 03:00 and the water alarm appears
- **THEN** the display SHALL light up and show the red bar until the alarm ends

#### Scenario: Window left open
- **WHEN** the house is set to away with a window open and nobody confirms the message
- **THEN** the display SHALL be lit for 10 minutes, and the screensaver SHALL come back after that

#### Scenario: Second warning
- **WHEN** the display went dark again with the window message still active and the intrusion alarm appears
- **THEN** the display SHALL light up again

#### Scenario: Countdown
- **WHEN** the arming countdown updates its text every second
- **THEN** the display SHALL stay lit until the countdown ends, and the limit SHALL count from its start

#### Scenario: Confirmed
- **WHEN** the only warning is confirmed
- **THEN** the screensaver SHALL come back after its usual time

#### Scenario: Green message
- **WHEN** a success message appears while the panel is dark
- **THEN** the panel SHALL stay dark

#### Scenario: Phone
- **WHEN** a warning appears while the kiosk page is open on a phone
- **THEN** the bar SHALL show it as before, without an error
