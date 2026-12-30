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
 * A page that was loaded while the server was away has no content, and no page
 * loads its data a second time. It therefore reloads once more when the server
 * is back (openspec change `reload-after-server-return`).
 *
 * No automatic reload while the page's own server is away: the browser would
 * show its error page, on which nothing of ours runs any more, and a wall panel
 * stays white. The page stays, shows the hint and reloads once its entry page
 * can be loaded again.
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
  /** True when the server of the GUI delivers the entry page, so a reload would work. */
  checkPage: () => Promise<boolean>;
  /** Reloads the page, at `url` when given. */
  reload: (url?: string) => void;
  now: () => number;
  setTimer: (fn: () => void, ms: number) => void;
  /** Where the time of the last automatic reload survives the reload (sessionStorage). */
  storage: RecoveryStorage | null;
  notify: (notice: RecoveryNotice) => void;
}

export const AUTO_RELOAD_KEY = 'overmind.autoReloadAt'
export const RELOAD_GUARD_MS = 5 * 60 * 1000
/** The last reload because the server was back; apart from the guard above. */
export const RETURN_RELOAD_KEY = 'overmind.returnReloadAt'
export const RETURN_RELOAD_DISTANCE_MS = 60 * 1000
export const HEALTH_POLL_MS = 5000

export class ConnectionRecovery {
  private deps: RecoveryDeps | null = null
  private running = false
  private reloading = false
  private hintShown = false
  /** a REST call has succeeded since the page was loaded */
  private succeeded = false
  /** a call stalled before the first success: the page has no content */
  private startedWithoutServer = false
  /** `/health` is asked until the server is back */
  private watching = false
  /** a reload of step 2 that waits until the entry page can be loaded */
  private pending: { url?: string; pageFile: boolean } | null = null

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
    if (!this.succeeded) {
      this.startedWithoutServer = true
    }
    try {
      let healthy = false
      try {
        await deps.restartClient()
        healthy = await deps.checkHealth()
      } catch (e) {
        healthy = false
      }
      if (healthy) {
        this.dropPendingStall()
      }
      if (healthy && this.startedWithoutServer && (this.watching || this.sinceReturnReload() >= RELOAD_GUARD_MS)) {
        // Not watching: the first check already succeeded. Then only once in 5
        // minutes, or a single call that always fails would reload for ever.
        await this.reloadOnReturn()
      } else if (healthy) {
        this.clearHint()
        deps.notify('renewed')
      } else {
        await this.escalate(false)
        if (this.startedWithoutServer) {
          this.watchForReturn(HEALTH_POLL_MS)
        }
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
  public async reportChunkError (targetUrl?: string): Promise<void> {
    if (this.deps == null || this.reloading) {
      return
    }
    await this.escalate(true, targetUrl)
  }

  /** The button of the hint: reloads now, or as soon as the entry page can be loaded. */
  public async reloadByHand (): Promise<void> {
    if (this.deps == null || this.reloading) {
      return
    }
    await this.reloadStep(true, this.pending != null ? this.pending.url : undefined)
  }

  /** A REST call succeeded: the server is reachable, so a shown hint goes away. */
  public reportSuccess (): void {
    this.succeeded = true
    this.dropPendingStall()
    this.clearHint()
  }

  /** The server answers again, so a page with its content needs no reload. A missing page file still does. */
  private dropPendingStall (): void {
    if (this.pending != null && !this.pending.pageFile) {
      this.pending = null
    }
  }

  /** Asks `/health` after `delay` and then every 5 s; one watch at a time. */
  private watchForReturn (delay: number): void {
    const deps = this.deps
    if (deps == null || this.watching || this.reloading) {
      return
    }
    this.watching = true
    deps.setTimer(async () => {
      if (this.reloading || (this.pending == null && !this.startedWithoutServer)) {
        this.watching = false
        return
      }
      // a missing page file only needs the GUI's server, not the overmind server
      let ready = this.pending != null && this.pending.pageFile
      if (!ready) {
        try {
          ready = await deps.checkHealth()
        } catch (e) {
          ready = false
        }
      }
      this.watching = false
      if (ready && this.pending != null && (this.pending.pageFile || !this.startedWithoutServer)) {
        await this.reloadStep(this.pending.pageFile, this.pending.url)
      } else if (ready && this.startedWithoutServer) {
        await this.reloadOnReturn()
      } else if (!ready) {
        this.watchForReturn(HEALTH_POLL_MS)
      }
    }, delay)
  }

  /** Reloads, or watches on until the distance to the last such reload is kept. */
  private async reloadOnReturn (): Promise<void> {
    const deps = this.deps
    if (deps == null || this.reloading) {
      return
    }
    const missing = RETURN_RELOAD_DISTANCE_MS - this.sinceReturnReload()
    if (missing > 0) {
      this.watchForReturn(missing)
      return
    }
    if (!await this.pageLoads()) {
      this.showHint()
      this.watchForReturn(HEALTH_POLL_MS)
      return
    }
    if (this.reloading) {
      return
    }
    this.remember(RETURN_RELOAD_KEY)
    this.reloading = true
    deps.reload()
  }

  private sinceReturnReload (): number {
    const last = this.stored(RETURN_RELOAD_KEY)
    const since = this.deps != null && last != null ? this.deps.now() - last : Infinity
    return since >= 0 ? since : Infinity
  }

  private clearHint (): void {
    if (this.hintShown && this.deps != null) {
      this.hintShown = false
      this.deps.notify('hintCleared')
    }
  }

  private showHint (): void {
    if (!this.hintShown && this.deps != null) {
      this.hintShown = true
      this.deps.notify('hint')
    }
  }

  private async pageLoads (): Promise<boolean> {
    try {
      return this.deps != null && await this.deps.checkPage()
    } catch (e) {
      return false
    }
  }

  private async escalate (pageFile: boolean, url?: string): Promise<void> {
    const deps = this.deps
    if (deps == null) {
      return
    }
    const now = deps.now()
    const last = this.stored(AUTO_RELOAD_KEY)
    if (last != null && now - last >= 0 && now - last < RELOAD_GUARD_MS) {
      this.showHint()
      return
    }
    await this.reloadStep(pageFile, url)
  }

  /** Reloads, or keeps the page with the hint and watches until its entry page loads. */
  private async reloadStep (pageFile: boolean, url?: string): Promise<void> {
    const loads = await this.pageLoads()
    if (this.deps == null || this.reloading) {
      return
    }
    if (!loads) {
      if (pageFile || this.pending == null) {
        this.pending = { url, pageFile }
      }
      this.showHint()
      this.watchForReturn(HEALTH_POLL_MS)
      return
    }
    this.remember(AUTO_RELOAD_KEY)
    this.reloading = true
    this.deps.reload(url)
  }

  private remember (key: string): void {
    try {
      if (this.deps != null && this.deps.storage != null) {
        this.deps.storage.setItem(key, String(this.deps.now()))
      }
    } catch (e) {
      // storage full or blocked: reload anyway, the loop guard is lost only for this tab
    }
  }

  private stored (key: string): number | null {
    const storage = this.deps != null ? this.deps.storage : null
    if (storage == null) {
      return null
    }
    try {
      const value = storage.getItem(key)
      const parsed = value != null ? Number(value) : NaN
      return isNaN(parsed) ? null : parsed
    } catch (e) {
      return null
    }
  }
}

export const singleton = new ConnectionRecovery()
