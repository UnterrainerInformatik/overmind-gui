import { singleton as axiosUtils } from '@/utils/axiosUtils'

/*
 * The intrusion alarm the server keeps (java-overmind-server, archived change
 * `2026-12-18-server-intrusion-alarm`, design "API contract"; GUI change
 * `kiosk-intrusion-alarm-from-server`):
 *
 *   GET  intrusionAlarm        -> { armed, awaySince, armedSince, active, revision,
 *                                   armDelaySeconds, entries[] }
 *        entry = { applianceId, kind: motion|light|open|tilted, name, time }
 *        Times are UTC without offset. `armDelaySeconds` is the server's arm
 *        delay after "Alle WEG" (java-overmind-server change
 *        `intrusion-alarm-expose-arm-delay`; GUI change
 *        `kiosk-arm-delay-from-server`). Open, no database work, safe to poll.
 *   POST intrusionAlarmConfirm { revision? } -> 200 the new state, or 409 with
 *        the current state when the revision is stale (an entry was added
 *        since). axiosUtils drops the 409 body, so the caller reads again.
 *   SSE  `intrusion-alarm`     the same JSON on every change, to every
 *        connection, without registration; not sent on connect.
 *
 * The answers are passed on raw; `normalizeAlarmState()` in
 * src/utils/intrusionAlarm.ts checks and converts them.
 */
export class IntrusionAlarmService {
  private static instanceField: IntrusionAlarmService

  protected server = 'uinf'

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new IntrusionAlarmService())
    }
    return this.instanceField
  }

  public async getState (): Promise<unknown> {
    return axiosUtils.getResponse(this.server, 'intrusionAlarm')
  }

  /** `revision` is that of the state that was on screen. Rejects with `status` 409 when it is stale. */
  public async confirm (revision: number): Promise<unknown> {
    return axiosUtils.post(this.server, 'intrusionAlarmConfirm', () => ({ revision }))
  }
}

export const singleton = IntrusionAlarmService.getInstance()
