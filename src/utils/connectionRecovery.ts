/**
 * Gets a stuck page out of its state on its own (openspec change
 * `recover-unresponsive-page`).
 *
 * The ladder, one step after the other, stopping at the first that helps:
 *   1. restart the REST client (cancel what is in flight, fresh client, SSE
 *      reconnect), then ask `/health`; if it answers, the page is recovered and
 *      the user is asked to tap again
 *   2. reload the page (a page file that failed to load skips step 1 and
 *      reloads straight at the address the user wanted)
 *   3. if the page reloaded itself less than 5 minutes ago, show a persistent
 *      hint instead - no reload loop
 *
 * Everything the ladder touches is injected, so this module knows nothing of
 * Vue, axios or the browser and can be unit tested in plain node.
 */

export type RecoveryNotice = 'renewed' | 'hint' | 'hintCleared'

export interface RecoveryStorage {
  getItem (key: string): string | null;
  setItem (key: string, value: string): void;
}

export interface RecoveryDeps {
  /** Cancels every REST call in flight, switches to a fresh client and reconnects SSE. */
  restartClient: () => void | Promise<void>;
  /** True when the server answers `/health` (within its own time limit) through the fresh client. */
  checkHealth: () => Promise<boolean>;
  /** Reloads the page, at `url` when given. */
  reload: (url?: string) => void;
  now: () => number;
  /** Where the time of the last automatic reload survives the reload (sessionStorage). */
  storage: RecoveryStorage | null;
  notify: (notice: RecoveryNotice) => void;
}

export const AUTO_RELOAD_KEY = 'overmind.autoReloadAt'
export const RELOAD_GUARD_MS = 5 * 60 * 1000

export class ConnectionRecovery {
  private deps: RecoveryDeps | null = null
  private running = false
  private reloading = false
  private hintShown = false

  constructor (deps?: RecoveryDeps) {
    if (deps) {
      this.deps = deps
    }
  }

  public configure (deps: RecoveryDeps): void {
    this.deps = deps
  }

  public get isHintShown (): boolean {
    return this.hintShown
  }

  /**
   * A REST call got no answer at all (time limit or network error). Several
   * stalls at about the same time run the recovery once.
   */
  public async reportStall (): Promise<void> {
    const deps = this.deps
    if (deps == null || this.running || this.reloading) {
      return
    }
    this.running = true
    try {
      let healthy = false
      try {
        await deps.restartClient()
        healthy = await deps.checkHealth()
      } catch (e) {
        healthy = false
      }
      if (healthy) {
        this.clearHint()
        deps.notify('renewed')
      } else {
        this.escalate()
      }
    } finally {
      this.running = false
    }
  }

  /**
   * A page file that is loaded on demand could not be loaded - after a GUI
   * update the old files are gone. A fresh REST client cannot fetch new page
   * code, so step 1 is skipped.
   */
  public reportChunkError (targetUrl?: string): void {
    if (this.deps == null || this.reloading) {
      return
    }
    this.escalate(targetUrl)
  }

  /** A REST call succeeded: the server is reachable, so a shown hint goes away. */
  public reportSuccess (): void {
    this.clearHint()
  }

  private clearHint (): void {
    if (this.hintShown && this.deps != null) {
      this.hintShown = false
      this.deps.notify('hintCleared')
    }
  }

  private escalate (url?: string): void {
    const deps = this.deps
    if (deps == null) {
      return
    }
    const now = deps.now()
    const last = this.lastAutoReload()
    if (last != null && now - last >= 0 && now - last < RELOAD_GUARD_MS) {
      if (!this.hintShown) {
        this.hintShown = true
        deps.notify('hint')
      }
      return
    }
    try {
      if (deps.storage != null) {
        deps.storage.setItem(AUTO_RELOAD_KEY, String(now))
      }
    } catch (e) {
      // storage full or blocked: reload anyway, the loop guard is lost only for this tab
    }
    this.reloading = true
    deps.reload(url)
  }

  private lastAutoReload (): number | null {
    const storage = this.deps != null ? this.deps.storage : null
    if (storage == null) {
      return null
    }
    try {
      const value = storage.getItem(AUTO_RELOAD_KEY)
      const parsed = value != null ? Number(value) : NaN
      return isNaN(parsed) ? null : parsed
    } catch (e) {
      return null
    }
  }
}

export const singleton = new ConnectionRecovery()
