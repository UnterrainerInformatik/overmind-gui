import { singleton as axiosUtils } from '@/utils/axiosUtils'
import { outcomeKnown } from '@/utils/vacuumProgram'
import type { VacuumProgramBody } from '@/utils/vacuumProgram'

/*
 * The weekly cleaning programs of the robot vacuums, held and started by the
 * server (java-overmind-server, change `vacuum-programs`,
 * `ai/draft-robot-vacuum-for-frontend.md` "Programs"; GUI change
 * `kiosk-vacuum-program`):
 *
 *   GET vacuumPrograms        -> [ entry ], one per robot vacuum, also without
 *       a program:
 *       entry = { applianceId, enabled, slots [ { time "HH:mm" (Europe/Vienna),
 *                 days "MON,TUE,…" (at least one) } ] (up to 14), suspended
 *                 (vacation: nothing starts), nextStart (epoch ms; null while
 *                 off, suspended or without a time) }
 *   PUT vacuumPrograms/<id>   { enabled?, slots? }: a missing field stays as it
 *       is, `slots` is always the whole list and `[]` removes the times. It
 *       creates the program if there is none (off until `enabled` is sent) and
 *       answers with the stored entry. It starts and stops nothing.
 *
 * A refusal is 400 or 404 with `{ reason }` in English and changes nothing;
 * axiosUtils leaves the reason on the error as `serverReason`. After a 503
 * (`the vacuum programs are busy`, `interrupted`) or a request without an
 * answer the outcome is not known: `put` marks that error with
 * `outcomeUnknown`, and the caller reads the programs again
 * (`vacuumLive.writeProgram`). The answers are passed on raw;
 * `normalizeEntry()` / `normalizePrograms()` in src/utils/vacuumProgram.ts
 * check them.
 */
export class VacuumProgramService {
  private static instanceField: VacuumProgramService

  protected server = 'uinf'

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new VacuumProgramService())
    }
    return this.instanceField
  }

  public async getAll (): Promise<unknown> {
    return axiosUtils.getResponse(this.server, 'vacuumPrograms')
  }

  public async put (applianceId: number, body: VacuumProgramBody): Promise<unknown> {
    try {
      return await axiosUtils.put(this.server, 'vacuumPrograms', applianceId, () => body)
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as any
      if (error && typeof error === 'object') {
        error.outcomeUnknown = !outcomeKnown(error.status)
      }
      throw err
    }
  }
}

export const singleton = VacuumProgramService.getInstance()
