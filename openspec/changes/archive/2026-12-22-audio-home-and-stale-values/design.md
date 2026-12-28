## Context

See proposal.md for the motivation. Findings of 2026-12-22 that shape the approach:

- **Away**: plan 65 is enabled while the house is away. The kiosk tile and the wall switch both fire the switch event of appliance 22, so only the server sees every way of leaving. Both paths already end in `IntrusionAlarmService.refreshArming()`; a 10 s ticker is the fallback.
- **Audio**: the server has play, pause, next and previous, but no stop; `MaApi.stop(queueId)` exists. `setGrouped` handles one room and blocks until MA shows the membership.
- **Weather**: the last good refresh was 17:45Z. Since 17:55Z almost every refresh ended 10.04 s after its start, which is the client's read timeout; four failed at once with HTTP 500 or 503. The REST client swallows the timeout and returns null, which the log reports as "no usable station feature". From the server two requests got no byte within 40 s; from the desktop one of several was answered after 9.7 s.
- **Heat pump**: Gerald sees it on the laptop after more than 20 minutes, only on the heat pump card, not on the air conditioners; it came sooner while the threshold was 120 s instead of 300 s. The device side is fine: heartbeats every ~14 s, no gap over 17 s in 7 minutes, no failed bridge cycle in 24 h. An 8 minute run, changes of tool and an 8 s connection loss in headless Chrome kept the card normal.
- **The picture was reproduced by silencing the live updates** while the connection stays open: the heat pump card turns red, the air conditioner cards with the same threshold stay normal, and `connected` stays true, so the page is not red either. The reason: the heat pump's alarm is computed on every render, the other cards' state only in `redraw()`, which runs when an update arrives. So "only the heat pump" means that no live update arrives at all. Opening the tab again loads fresh values over REST, which hides the dead connection until the threshold passes again.
- The server already writes a keepalive every 15 s, but as an SSE comment, which `EventSource` does not hand to the page. The client has no check for silence; `lastActivityTs` is only read when the window gets the focus. **Not proven**: what makes the connection on the laptop die silently (sleep, change of Wi-Fi or a half-open connection are likely).
- Reading `TransportRegistry` turned up one real race: `destroyTransport` checks that an appliance has no observers and then removes the entry. A transport registered in between is added to the set that is being removed and gets no further updates of that appliance. That gives exactly the reported picture, but the window is very short; it does not explain "always".

## Goals / Non-Goals

**Goals:**
- Leaving by any way stops the music within a second or two.
- One tap restores the normal audio state of the house.
- A dead live connection is noticed and replaced within a minute, whatever killed it, and no card shows old values as current.

**Non-Goals:**
- Starting music again on coming home.
- Changing manual mutes, light links, balance or EQ with "Alle zusammen".
- A second weather source. It would be the only help against a full GeoSphere outage; to be decided separately if outages repeat.

## Decisions

### D1: The server stops the music, on the edge to away

Hook in `IntrusionAlarmService.applyPlan`, with its own edge: previously known as disabled, now enabled. The first reading after a start is only the baseline. The return value of `arming.update()` is not used: it also reports a new arming after a server start while away and when plan 65 is edited while enabled. The stop runs on another thread, because the audio calls wait for MA. If MA is not connected, the stop is skipped with a log line; a late stop could hit music started after coming home.

The stop is sent at once, not after the arming delay. Alternative: call the audio routes from the kiosk tile. Rejected, the wall switch would not stop anything.

### D2: Stop, not pause

Gerald asked for a plain stop. It goes to the main group, to every solo room and to every web player that is playing. Queues are kept. Whether MA keeps the position of an audiobook on stop is checked in the live test (task 5.2); if it does not, audiobooks and podcasts get pause instead.

### D3: One server action for regrouping

`POST /audio/regroup`, no body. Alternative: the GUI sends grouped and volume per room. Rejected: about 18 requests, a half-finished house when the tablet goes to sleep, and the pending-removal and own-queue cases would be handled from outside.

Sequence:
1. Remember whether the main group is playing.
2. For every available room that is outside: end an open removal as `setGrouped` does, and clear the room's own group queue where it still holds a speaker.
3. One `set_members` with all missing speakers and one verification, instead of one round per room.
4. Set each room to its `homeVolume` through `roomVolumeCommand`, which keeps the balance of Wohn-Esszimmer and changes only the desired volume of an emulation-muted room.
5. Main group: play if it was playing in step 1, else stop.

The volumes are set before play. Answer: `200 {rooms: [{roomId, ok, reason}]}`; `503` when MA is not connected or the main group is unknown. A second call while one runs answers `409`.

A solo room that was playing while the main group was idle ends up in the group and silent. That follows from "otherwise stop". The room's own queue may be lost in step 2.

### D4: Base volume is a column, not a class of box

`audioRoom.homeVolume`, 0..100, nullable, edited through `/audiorooms`. Null means the room keeps its volume. A size (big/small) plus exceptions for Wohnzimmer, Keller and Klo would need more fields for the same result. The column is configuration and stays out of the hooks that protect the desired state.

| Room | id | homeVolume |
|---|---|---|
| Wohn-Esszimmer | 13 | 30 |
| Keller/Hauptraum | 2 | 30 |
| Klo | 6 | 12 |
| Spielezimmer | 8 | 20 |
| Zimmer Alex | 9 | 20 |
| Zimmer Stefan | 10 | 20 |
| Bad | 12 | 16 |
| Keller/Vorraum | 15 | 16 |
| Atrium 1. Stock | 17 | 16 |

### D5: The button is an action at the end of the audio tool bar

After the six tools, set apart by the same line as the back arrow, icon `home_max` or similar, label "Alle zusammen" (en "All together"). It is never "active" and does not change the tool. One tap, no question, in line with the rule that the tablet gets no extra taps. While the action runs it is disabled and shows that it is working; its request has a time limit of 60 s, so that a slow MA is not taken for a stalled connection. On a phone it is reached by scrolling the bar; the fade at the cut edge already shows that more follows.

### D6: A sign of life the page can see

The server sends its keepalive as the named event `keepalive` every 15 s, in place of the comment. The client counts every event as activity. When 45 s (three missed signs) pass without any, it sets `connected` to false, closes the connection and opens a new one; all transports are registered again as after any reconnect. The red page appears as the wanted sign of a missing connection and goes away on success.

The check starts only after the first `keepalive` of a connection, so the new GUI does not reconnect in a loop against an older server. A timer that fires late (sleep, throttled background tab) judges by the time since the last event, which is right after a sleep as well.

Alternative: each card asks the server over REST before it turns red. Rejected: it treats one card and leaves the lights, contacts and air conditioners on old values.

### D6a: Offline is judged by the clock

`Floorplan` re-evaluates the offline state of its appliances every 15 s, not only with an update. Then all cards follow the same rule. This comes after D6 in order, because alone it would only turn more cards red.

The red heat pump card names its reason ("offline seit 21:14", "Brücke gestört", lock for the brake).

### D7: Weather refresh

30 s read timeout for the observation and one more try after a timeout or a 5xx answer; 10 s for the hourly rain, no second try. That caps one refresh at 70 s in a 10-minute slot. It runs off the crontab thread. A timeout is logged as a timeout.

### D8: Found while building

- A second race in `TransportRegistry` had the same effect as the one named above and is fixed with it: a page that changes its view deregisters and registers on the same connection at the same moment, and the new transport could land in a set that was just being removed. A repeated test against the old code reproduced the lost updates.
- D5: the icon is `group_work` (a circle around three dots). `home_max` is drawn as an empty rounded rectangle and says nothing.
- D5: at 768 px the icon buttons of the audio bar shrink from 64 to about 55 px, and the names of the inactive tools give way to icons there. At 360 px "Zurück" keeps its name with smaller gaps, so that the six tools fit; before, the row was 14 px too wide.
- D6a: the reason is a line of its own at the bottom of the card, which grows by 14 px only while it is red.

## Risks / Trade-offs

- [What kills the connection stays unknown] → D6 works for any cause; one console line per forced reconnect with the time since the last event shows how often it happens.
  Live check 2026-12-28 (5.4): "Fenster / Klima" stayed open on two of Gerald's computers, with a sleep; both reconnected and showed everything normal. The console lines were not recorded, so what interrupted the connection before stays unknown.
- [A laptop waking up shows the red page for a moment] → wanted; the reconnect on focus already exists.
- [Accidental tap on "Alle zusammen" silences a child's solo room] → accepted for the single tap; the button stands apart from the tools.
- [MA refuses part of the membership change] → the verification names the rooms, the GUI shows them in one message.
- [Away is switched on by mistake] → music stops, queues stay, play continues.

## Migration Plan

1. Server change: code, tests, deploy; the new column is nullable.
2. Enter the nine base volumes through `/audiorooms`.
3. GUI change, deploy by push to master.

Rollback: each side on its own; without the route the button shows an error message and changes nothing.
