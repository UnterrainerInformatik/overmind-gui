import { singleton as axiosUtils } from '@/utils/axiosUtils'
import type { WakeAlarmBody } from '@/utils/wakeAlarm'

/*
 * The wake alarms the server keeps (java-overmind-server, change `wake-alarm`,
 * and `wake-alarm-rooms-and-songs`, `ai/primer/endpoints.md` "Wake alarm"; GUI
 * changes `kiosk-wake-alarm`, `kiosk-wake-alarm-rooms-and-own-music`):
 *
 *   GET    wakeAlarmState   -> { suspended, rooms[], alarms[], running[] }
 *          room    = { audioRoomId, name, light colour|dimmer|switch }: the rooms
 *                    that accept alarms and what their light does: colours of
 *                    the theme, brightness only, or on once at the wake time
 *          alarm   = { id, audioRoomId, time "HH:mm" (Europe/Vienna), days
 *                      "MON,TUE,…" (empty = once), theme (always required),
 *                      mediaUri (`library://track/<id>` or null: a song that
 *                      plays in place of the theme's sound, repeating, rising
 *                      from the lowest volume), mediaName (its title, set by
 *                      the server), volume 0–100, lightLeadMinutes 1–45
 *                      (stored and ignored in a `switch` room), enabled,
 *                      muted, nextRingAt (UTC, null when disabled) }
 *          running = { audioRoomId, alarmId (null for a preview), preview,
 *                      phase light|sound|snoozed, silent, mediaUri, mediaName
 *                      (null when the song was gone and the theme wakes), … },
 *                      one per room
 *   SSE    `wake-alarm`     the same JSON on every change, to every connection,
 *          without registration; not sent on connect.
 *   POST   wakeAlarms       a new alarm, the body below
 *   PUT    wakeAlarms/<id>  the whole alarm: volume and lead time that are left
 *          out fall back to the defaults and a missing mediaUri means the
 *          theme's sound, so on/off and mute send everything
 *   DELETE wakeAlarms/<id>
 *   GET    wakeAlarmThemes  -> [ { id, name (English) } ]
 *   POST   wakeAlarmStop    ends the room's alarm or preview; 204, also when
 *          nothing runs
 *   POST   wakeAlarmPreview { theme, mediaUri?, volume? }: about 40 s; a song
 *          rises within ten seconds; 409 while an alarm runs there
 *
 * A refusal is 400 (409 for the preview) with `{ reason }` in English (a room
 * without speaker or light, a song that is no track of the library, does not
 * exist or cannot be checked because Music Assistant does not answer), which
 * axiosUtils leaves on the error as `serverReason`. The answer of a write has
 * no `nextRingAt`: read the state afterwards. The state is passed on raw;
 * `normalizeState()` in src/utils/wakeAlarm.ts checks it.
 */
export class WakeAlarmService {
  private static instanceField: WakeAlarmService

  protected server = 'uinf'

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new WakeAlarmService())
    }
    return this.instanceField
  }

  public async getState (): Promise<unknown> {
    return axiosUtils.getResponse(this.server, 'wakeAlarmState')
  }

  public async getThemes (): Promise<unknown> {
    return axiosUtils.getResponse(this.server, 'wakeAlarmThemes')
  }

  public async create (alarm: WakeAlarmBody): Promise<{ id?: number }> {
    return axiosUtils.post(this.server, 'wakeAlarms', () => alarm)
  }

  /** Always the whole alarm (`bodyOf()` in src/utils/wakeAlarm.ts). */
  public async update (id: number, alarm: WakeAlarmBody): Promise<{ id?: number }> {
    return axiosUtils.put(this.server, 'wakeAlarms', id, () => alarm)
  }

  public async remove (id: number): Promise<void> {
    return axiosUtils.del(this.server, 'wakeAlarms', id)
  }

  public async stop (roomId: number): Promise<void> {
    return axiosUtils.postToPath(this.server, 'wakeAlarmStop', { roomId }, () => ({}))
  }

  /** With `mediaUri` the song plays in place of the theme's sound. */
  public async preview (roomId: number, theme: string, volume: number, mediaUri: string | null = null): Promise<void> {
    return axiosUtils.postToPath(this.server, 'wakeAlarmPreview', { roomId }, () => ({ theme, mediaUri, volume }))
  }
}

export const singleton = WakeAlarmService.getInstance()
