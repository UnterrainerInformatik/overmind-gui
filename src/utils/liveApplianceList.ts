/**
 * Keeps a few state values of all appliances of some types up to date, for
 * components that live as long as kiosk mode does (the water alarm, the window
 * messages, the intrusion alarm): REST for the list, SSE for changes. The repeated load catches up
 * on missed updates and finds appliances added later. Nothing here ends a
 * value: a failed load or a lost connection keeps the last known one.
 */
import { singleton as appliancesService } from '@/utils/webservices/appliancesService'
import { singleton as overmindUtils, setPathValue } from '@/utils/overmindUtils'
import { SseClient } from '@/utils/sseClient'
import type { Handle, TransportUpdate } from '@/utils/sseClient'

const RELOAD_MS = 60000
const RETRY_MS = 30000
// A request that never answers must not stop the loads.
const LOAD_TIMEOUT_MS = 20000
// The server sends a change over SSE a moment before it is in the database the
// REST answer comes from, so a load this soon after may still carry the old value.
const SSE_WINS_MS = 5000

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface LiveApplianceListOptions {
  /** Appliance types to load, one REST request each. */
  types: string[];
  /**
   * Keeps only the enabled appliances of these types it returns true for; none
   * keeps all of them. It sees the appliance as REST sends it, before its state is parsed.
   */
  filter?: (appliance: any) => boolean;
  /** State paths to follow, e.g. `floods[0].flood`. */
  paths: string[];
  /** Milliseconds between two live updates; 0 sends every change, also a short pulse. */
  minInterval: number;
  /** The fresh list after every load. Later live changes are written into these same objects. */
  onList?: (appliances: any[]) => void;
  /**
   * Called when a value changed, once all values of the same load or live
   * update are in `appliance`, so related values (a window's open and tilt) fit
   * together. `previous` is undefined if none was known.
   */
  onChange?: (appliance: any, path: string, value: unknown, previous: unknown) => void;
}

interface Change {
  appliance: any;
  path: string;
  value: unknown;
  previous: unknown;
}

function getPathValue (root: any, path: string): any {
  return path.replace(/\[(\d+)\]/g, '.$1').split('.')
    .reduce((node, key) => node === undefined || node === null ? undefined : node[key], root)
}

// Only a real value replaces a known one, not a missing or unreadable one.
// Text counts too, for a light's "ON"/"OFF".
function isValue (value: unknown): boolean {
  return typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string'
}

export class LiveApplianceList {
  private options: LiveApplianceListOptions
  private appliances: any[] = []
  private stopped = false
  private loading = false
  private timer: ReturnType<typeof setTimeout> | undefined
  private sseHandle: Handle | null = null
  private sseTimes: Record<string, number> = {}
  private transportKey = ''
  private generation = 0

  constructor (options: LiveApplianceListOptions) {
    this.options = options
  }

  start (): void {
    this.loadAndSchedule()
  }

  stop (): void {
    this.stopped = true
    clearTimeout(this.timer as any)
    this.releaseTransport()
  }

  /** Loads now instead of at the next turn. */
  reload (): void {
    if (!this.loading && !this.stopped) {
      clearTimeout(this.timer as any)
      this.loadAndSchedule()
    }
  }

  private async loadAndSchedule (): Promise<void> {
    let delay = RELOAD_MS
    this.loading = true
    try {
      await this.load()
    } catch (e) {
      delay = RETRY_MS
    }
    this.loading = false
    if (!this.stopped) {
      this.timer = setTimeout(() => this.loadAndSchedule(), delay)
    }
  }

  private async load (): Promise<void> {
    const { types, filter, paths, onList } = this.options
    const startedAt = Date.now()
    let timeout: ReturnType<typeof setTimeout> | undefined
    // All or nothing: a list without one type would look as if its appliances were gone.
    const responses: any = await Promise.race([
      Promise.all(types.map(type => appliancesService.getList({ additionalQueryParams: `type=${type}` }))),
      new Promise((resolve, reject) => {
        timeout = setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT_MS)
      })
    ]).finally(() => clearTimeout(timeout as any))
    if (this.stopped) {
      return
    }
    // The server may ignore the type filter and send all appliances, so the
    // same appliance may come in more than one answer.
    const loaded: any[] = []
    const changes: Change[] = []
    for (const response of responses) {
      for (const a of response.entries) {
        if (a.enabled && types.includes(a.type) && !loaded.some(l => l.id === a.id) && (!filter || filter(a))) {
          loaded.push(a)
        }
      }
    }
    for (const appliance of loaded) {
      overmindUtils.parseState(appliance)
      if (!appliance.state) {
        appliance.state = {}
      }
      const old = this.appliances.find(a => a.id === appliance.id)
      for (const path of paths) {
        const known = old && getPathValue(old.state, path)
        const value = getPathValue(appliance.state, path)
        const fromSse = this.sseTimes[`${appliance.id}:${path}`] > startedAt - SSE_WINS_MS
        if (isValue(known) && (fromSse || !isValue(value))) {
          setPathValue(appliance.state, path, known)
        } else if (value !== known) {
          changes.push({ appliance, path, value, previous: known })
        }
      }
    }
    this.appliances = loaded
    for (const { appliance, path, value, previous } of changes) {
      this.changed(appliance, path, value, previous)
    }
    if (onList) {
      onList(loaded)
    }
    this.updateTransport()
  }

  // Not awaited by the load: while there is no live connection, the
  // registration stays pending and goes through once the connection is there.
  private updateTransport (): void {
    const ids = this.appliances.map(a => a.id).sort((a, b) => a - b)
    const key = ids.join(',')
    if (key === this.transportKey) {
      return
    }
    this.releaseTransport()
    if (ids.length === 0) {
      return
    }
    this.transportKey = key
    const generation = this.generation
    SseClient.getInstance().registerTransport({
      minInterval: this.options.minInterval,
      selection: { perAppliance: ids.map(id => ({ applianceId: id, paths: this.options.paths })) }
    }, payload => {
      if (generation === this.generation) {
        this.onTransportUpdate(payload)
      }
    }).then(handle => {
      if (generation === this.generation) {
        this.sseHandle = handle
      } else {
        SseClient.getInstance().unregisterTransport(handle)
      }
    }).catch(() => {
      // Forget the key, so that the next load tries again.
      if (generation === this.generation) {
        this.transportKey = ''
      }
    })
  }

  private releaseTransport (): void {
    this.generation += 1
    this.transportKey = ''
    if (this.sseHandle) {
      SseClient.getInstance().unregisterTransport(this.sseHandle)
      this.sseHandle = null
    }
  }

  private onTransportUpdate (payload: TransportUpdate): void {
    const values = payload && (payload as any).values
    const changes: Change[] = []
    for (const { applianceId, path, value } of values || []) {
      const appliance = this.appliances.find(a => a.id === applianceId)
      if (!appliance || !this.options.paths.includes(path) || !isValue(value)) {
        continue
      }
      this.sseTimes[`${applianceId}:${path}`] = Date.now()
      const previous = getPathValue(appliance.state, path)
      if (value !== previous) {
        setPathValue(appliance.state, path, value)
        changes.push({ appliance, path, value, previous })
      }
    }
    for (const { appliance, path, value, previous } of changes) {
      this.changed(appliance, path, value, previous)
    }
  }

  private changed (appliance: any, path: string, value: unknown, previous: unknown): void {
    if (this.options.onChange) {
      this.options.onChange(appliance, path, value, previous)
    }
  }
}
