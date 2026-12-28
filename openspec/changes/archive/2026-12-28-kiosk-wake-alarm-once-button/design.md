## Context

`draft.days` is the server's text of days ("MON,TUE,…"); the empty text means once. `KioskWeekdays` edits it by
`v-model` and is shared with the editor of the vacuum program. See proposal.md for the reason of the change.

## Goals / Non-Goals

**Goals:**
- "Once" in one tap, and one tap back

**Non-Goals:**
- A date for an alarm that rings once: it rings at the next occurrence of its time, as the server does it
- Any change to the list of alarms, to the server or to the vacuum program

## Decisions

### D1: The button belongs to the alarm editor, not to `KioskWeekdays`

What no day means is the caller's business; the component says so already, and for the vacuum no day is invalid.
Alternative: an option of `KioskWeekdays` that shows the button. Rejected: a shared component would know one caller's
meaning.

### D2: No state of its own for "once"

The button is chosen when `draft.days === ''`. A separate flag could contradict the days. This also covers the last day
deselected by hand and an alarm opened without days.

### D3: The days to bring back are the last non-empty ones

The editor remembers the last non-empty `draft.days`, starting with those the alarm was opened with, and forgets them
when it opens again. The step itself (`days`, `remembered` → new `days`) is a pure function in `wakeAlarm.ts` with unit
tests. Alternatives for a tap on the chosen button: nothing, which leaves a slip to be repaired with up to seven taps;
or Monday to Friday, which invents days nobody chose.

### D4: A toggle button, not an eighth day

It has the look of the editor's chips (`alarm-theme`), not the circle of a day, and `aria-pressed`. It stands in the
labelled group of the days, so a screen reader names it with "Tage".

### D5: Place

From 600 px on right of the days in the same row; on the phone, where the seven days take the whole width, on its own
line below them. `ai/mocks/kiosk-wake-alarm-once.html` shows both.

Days and button need 511 px, which the column has from a window of about 920 px on. Below that (a phone in landscape)
the row wraps, so the button goes below the days instead of sticking out of the editor.

### D6: The note stands in the line of the label "Tage"

Measured in the mock at 1024x600, the bedroom's editor with a song: with the note on its own line below the days the
content is 425 px high for 414 px of room, so it scrolls by 11 px. That is so today as well when no day is chosen, but
the button makes the case common. In the label's line, which keeps its 20 px, the note costs no height (394 px, 20 px
spare) and the rows below no longer jump by 31 px at the tap.

## Risks / Trade-offs

- [On the phone the button's own line costs 52 px: at 390x844 the editor without a song just fits today and then
  scrolls by 52 px, so the slider "Licht vorher" is below the edge] → accepted; time, days and sound stay in view, the
  foot with "Speichern" does not scroll, and the editor with a song scrolls there already.
