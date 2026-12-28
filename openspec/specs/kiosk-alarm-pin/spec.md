# kiosk-alarm-pin Specification

## Purpose

Lets the people of the house disarm the intrusion alarm at a kiosk device with a PIN, and tells them when a PIN is
wrong, when the input is locked and how to lift the lock.

## Requirements

### Requirement: Number pad disarms the house

While the server requires a PIN, the kiosk SHALL offer a number pad with the digits 0 to 9, a key that deletes and an
"OK" key. It SHALL also take digits, Backspace and Enter from a keyboard. The PIN SHALL be sent only with "OK" or Enter,
as text, so a leading zero survives, and "OK" SHALL do nothing without a digit. The input SHALL show how many digits were
typed and never the digits. A right PIN SHALL disarm the house without a further step.

#### Scenario: Right PIN
- **WHEN** the house is armed in the mode "Weg" and the right PIN is entered and confirmed with "OK"
- **THEN** the pad SHALL close, the red frame SHALL disappear and the tile "Alle" SHALL mark "daheim"

#### Scenario: Leading zero
- **WHEN** 0, 4, 2, 0 and "OK" are tapped
- **THEN** the PIN "0420" SHALL be sent as text

#### Scenario: Not every digit
- **WHEN** four digits are typed
- **THEN** nothing SHALL be sent before "OK"

#### Scenario: Disarmed elsewhere
- **WHEN** the pad is open on two devices and the right PIN is entered on one
- **THEN** the pad SHALL close on both

### Requirement: When the number pad opens

While the server requires a PIN, the pad SHALL be open on a wall panel when its screensaver ends, and it SHALL open on
every kiosk device when an entry delay starts. On other devices it SHALL NOT open by itself otherwise. A tap on a state
of the tile "Alle" or on the tile "Urlaub" SHALL open it and SHALL switch nothing. While no PIN is required, the pad
SHALL NOT open. It SHALL be closable without a PIN and SHALL NOT cover the info bar.

#### Scenario: Coming home
- **WHEN** the house is armed, a PIN is required and a dark wall panel is woken
- **THEN** the number pad SHALL be the first thing shown

#### Scenario: Closed and woken again
- **WHEN** the pad was closed with the X, the panel went dark and is woken again
- **THEN** the pad SHALL be shown again

#### Scenario: Entry delay
- **WHEN** the server starts an entry delay while a PIN is required
- **THEN** the pad SHALL open on every kiosk device, inside the pulsing frame

#### Scenario: Phone while away
- **WHEN** the kiosk is opened on a phone while the house is armed and no entry delay runs
- **THEN** the pad SHALL NOT open by itself

#### Scenario: Tile while armed
- **WHEN** a PIN is required and "daheim", "schlafen" or "Urlaub" is tapped
- **THEN** the pad SHALL open and no switching command SHALL be sent

#### Scenario: Within the arm delay
- **WHEN** "Weg" was tapped a minute ago and "daheim" is tapped
- **THEN** the house SHALL switch back without a PIN

#### Scenario: No PIN set
- **WHEN** the house is armed and the server requires no PIN
- **THEN** no pad SHALL open and the tiles SHALL switch as before

### Requirement: Wrong PIN and lock

After a wrong PIN the pad SHALL clear the input and say that it was wrong and how many attempts are left. When the server
reports the lock, every pad SHALL show "Gesperrt" without any key to type. One confirmation SHALL send exactly one
request: while it runs, no key SHALL take effect, and a request SHALL NOT be repeated by itself.

#### Scenario: Wrong once
- **WHEN** a wrong PIN is confirmed for the first time
- **THEN** the input SHALL be empty and the pad SHALL say that two attempts are left

#### Scenario: Wrong three times
- **WHEN** the third wrong PIN is confirmed
- **THEN** the pad SHALL show "Gesperrt", and the alarm message SHALL appear as soon as the server reports an entry

#### Scenario: Double tap on OK
- **WHEN** "OK" is tapped twice in quick succession with a wrong PIN
- **THEN** one attempt SHALL be used

#### Scenario: Woken while locked
- **WHEN** a wall panel is woken while the lock holds
- **THEN** the pad SHALL show "Gesperrt"

### Requirement: PIN could not be checked

When the server answers with an error or not at all, the pad SHALL say that the PIN could not be checked, clear the input
and stay usable. It SHALL then show the attempts the server reports.

#### Scenario: Server not reachable
- **WHEN** "OK" is tapped and no answer arrives within the time limit
- **THEN** the pad SHALL say that the PIN could not be checked and SHALL take a new input

#### Scenario: Server error
- **WHEN** the server answers with 500
- **THEN** the number of attempts left SHALL be unchanged

### Requirement: Unlock

While the lock holds, the settings menu SHALL show an entry "Entsperren"; otherwise it SHALL NOT. It SHALL open the
number pad for the unlock PIN. The pad SHALL close after every attempt, right or wrong. A right unlock PIN SHALL lift the
lock and disarm the house. A wrong one, or a failed check, SHALL be told by a message in the info bar that goes away by
itself.

#### Scenario: Right unlock PIN
- **WHEN** the lock holds and the right unlock PIN is confirmed
- **THEN** the pad SHALL close, the house SHALL be disarmed and the entry SHALL be gone from the menu

#### Scenario: Wrong unlock PIN
- **WHEN** a wrong unlock PIN is confirmed
- **THEN** the pad SHALL close and the info bar SHALL say that the PIN was wrong, also while the alarm message is active

#### Scenario: Not locked
- **WHEN** the settings menu is opened while the lock does not hold
- **THEN** it SHALL have no entry "Entsperren"

### Requirement: The PIN stays secret

The kiosk SHALL NOT store a typed PIN, write it into a log or an address, or show it. The input SHALL be cleared when the
pad closes, when the screensaver starts and after 30 seconds without a key.

#### Scenario: Left half typed
- **WHEN** two digits are typed and nobody touches the pad for 30 seconds
- **THEN** the input SHALL be empty

#### Scenario: Log
- **WHEN** a PIN is refused or the request fails
- **THEN** neither the console nor the page's log SHALL contain the PIN
