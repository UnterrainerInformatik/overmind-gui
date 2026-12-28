## Context

`KioskWakeAlarm.vue` `preview()` posts `wakeAlarmPreview` and then sets `editorOpen` and `listOpen` to false, so the
"Stopp" of the room on the map is seen. The state `{ running[] }` comes from `GET wakeAlarmState` and after that from
the SSE event `wake-alarm` on every change; `reload()` is called after each write. A preview is a `running` entry
with `preview: true` for its room; the server ends it by itself (today after about 40 s) and answers 409 to a preview
while an alarm runs in the room.

## Goals / Non-Goals

**Goals:**
- The editor survives a preview with its unsaved values.
- No second start while something runs in the room.

**Non-Goals:**
- A "Stopp" in the editor. The preview is short and ends by itself; the room's "Stopp" on the map and in the list
  stays the place to end it (Gerald asked for greying out only).
- Any own timer in the page for the length of the preview.

## Decisions

**D1: The button follows the server's state, not a timer.** `AlarmEditor` gets a prop that says what runs in its room
(`'preview'`, `'alarm'` or nothing), computed in the view from `state.running`. The length of the preview is the
server's and will change with its time lapse; a timer in the page would be wrong the day it does. Alternative, a
local flag set on the tap and cleared after 40 s: rejected for that reason, and it would not know a preview started
from another panel.

**D2: Bridge between the answer and the state.** The view already holds `busy` until `reload()` after the POST has
returned, so the button goes from "busy" to "running" without a gap. If the POST is refused, the refusal is shown as
today and the button is free again.

**D3: Also greyed while an alarm runs in the room.** The server refuses a preview then (409); a button that can only
fail is not offered. The text changes to "Vorschau läuft" only for a preview, so the reason for the grey is said;
during an alarm it keeps its text.

**D4: The list stays open too.** On the tablet the editor lies over the room's list; closing the list alone would
make no sense and would lose the place the user came from.

**D5: The note of a refusal.** The snackbar is shown by the view with `app`, above the dialog, as after saving.

## Risks / Trade-offs

- [The SSE event of the end is lost] → the button would stay grey. The existing `acquire()` reloads the state on
  reconnect; in addition the view reloads once when a preview has been listed for more than two minutes.
- [The "Stopp" on the map is hidden behind the editor on the tablet] → accepted, see Non-Goals; closing the editor
  with the X shows it.
