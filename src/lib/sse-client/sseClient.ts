import {
  Handle,
  NamedEventHandler,
  SelectionShape,
  SseClientConfig,
  Subscription,
  SubscriptionAggregate,
  SubscriptionSpec,
  TransportCallback,
  TransportSpec,
  TransportUpdate,
  ValueTriple
} from './types'
import { plainAdapter } from './reactivity'

interface HandleRecord {
  handle: Handle;
  spec: TransportSpec;
  callback: TransportCallback;
  transportId: string | null;
  initialResolve: ((h: Handle) => void) | null;
  initialReject: ((err: Error) => void) | null;
  // Bumped by every register attempt and by cancelRetry(); an answer whose
  // attempt is no longer the latest one is dropped.
  registerGeneration: number;
  retryTimer: ReturnType<typeof setTimeout> | null;
  retryAttempt: number;
}

interface SubscriptionRecord {
  subscription: Subscription;
  spec: SubscriptionSpec;
  handle: Handle | null;
  transportId: string | null;
  generation: number;
  staleTimer: ReturnType<typeof setTimeout> | null;
  closed: boolean;
  allKeys: string[];
  selectedIds: Set<number>;
}

function selectedIdsForSelection (selection: SelectionShape): Set<number> {
  const ids = new Set<number>()
  if ('perAppliance' in selection) {
    for (const entry of selection.perAppliance) {
      ids.add(entry.applianceId)
    }
  } else {
    for (const id of selection.applianceIds) {
      ids.add(id)
    }
  }
  return ids
}

function flatKeysForSelection (selection: SelectionShape): string[] {
  const keys: string[] = []
  if ('perAppliance' in selection) {
    for (const entry of selection.perAppliance) {
      for (const path of entry.paths) {
        if (path === '**') {
          continue
        }
        keys.push(`${entry.applianceId}:${path}`)
      }
    }
  } else {
    for (const id of selection.applianceIds) {
      for (const path of selection.paths) {
        if (path === '**') {
          continue
        }
        keys.push(`${id}:${path}`)
      }
    }
  }
  return keys
}

let handleCounter = 0
function nextHandleId (): string {
  handleCounter++
  return 'sse-' + handleCounter
}

export class SseClient {
  private readonly config: Required<Pick<SseClientConfig, 'reactivity' | 'reconnectDelayMs' | 'silenceTimeoutMs' | 'debug' | 'registerRetryBaseDelayMs' | 'registerRetryMaxDelayMs'>> & SseClientConfig

  private connectionId: string | null = null
  private eventSource: EventSource | null = null
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private handles: Map<string, HandleRecord> = new Map()
  private byTransportId: Map<string, HandleRecord> = new Map()
  private pendingInitialUpdates: Map<string, unknown> = new Map()
  private pathCache: Map<string, unknown> = new Map()
  private subscriptions: Set<SubscriptionRecord> = new Set()
  private _connected = false
  private lastActivityTs = 0
  private silenceTimer: ReturnType<typeof setInterval> | null = null
  private listeners: Map<string, Set<NamedEventHandler>> = new Map()
  private nativeListeners: Map<string, (e: MessageEvent) => void> = new Map()

  constructor (config: SseClientConfig) {
    this.config = {
      ...config,
      reactivity: config.reactivity ?? plainAdapter,
      reconnectDelayMs: config.reconnectDelayMs ?? 3000,
      silenceTimeoutMs: config.silenceTimeoutMs ?? 45000,
      debug: config.debug ?? false,
      registerRetryBaseDelayMs: config.registerRetryBaseDelayMs ?? 1000,
      registerRetryMaxDelayMs: config.registerRetryMaxDelayMs ?? 30000
    }
  }

  public get connected (): boolean {
    return this._connected
  }

  /**
   * Force an immediate reconnect attempt, skipping the reconnect backoff timer.
   *
   * Intended to be called when a tab/display is re-activated after being
   * backgrounded: the browser may keep a dead EventSource stuck in CONNECTING
   * (so ensureConnection's guard would refuse a fresh attempt), or it may still
   * report the socket as OPEN even though it silently died while hidden. In
   * both cases waiting for the native/app backoff can take several seconds.
   *
   * A connection that is confirmed open and has shown recent activity is left
   * untouched; anything else is torn down and reopened right away.
   */
  public reconnectNow (): void {
    if (!this.hasConsumers()) {
      return
    }
    const open = !!this.eventSource && this.eventSource.readyState === EventSource.OPEN
    const recentlyActive = Date.now() - this.lastActivityTs < 15000
    if (this._connected && open && recentlyActive) {
      return
    }
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug('[SSE] reconnectNow forcing reconnect', {
        connected: this._connected,
        readyState: this.eventSource && this.eventSource.readyState,
        msSinceActivity: this.lastActivityTs ? Date.now() - this.lastActivityTs : null
      })
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.destroyConnection()
    this.ensureConnection()
  }

  private hasConsumers (): boolean {
    return this.handles.size > 0 || this.listeners.size > 0
  }

  private authHeader (): Record<string, string> {
    return this.config.authHeader ? this.config.authHeader() : {}
  }

  private ensureConnection (): void {
    if (this.eventSource && this.eventSource.readyState !== EventSource.CLOSED) {
      return
    }
    if (this.reconnectTimer) {
      return
    }
    this.destroyConnection()

    const url = this.config.buildSseUrl()
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug('[SSE] opening EventSource', { url })
    }
    this.eventSource = new EventSource(url)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.eventSource.addEventListener('connected', (e: any) => {
      this.onConnected(e)
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.eventSource.addEventListener('transport-update', (e: any) => {
      this.onTransportUpdate(e)
    })
    this.eventSource.addEventListener('keepalive', () => {
      this.lastActivityTs = Date.now()
      this.watchSilence()
    })
    this.listeners.forEach((_handlers, name) => {
      this.attachNativeListener(name)
    })
    this.eventSource.onmessage = (e: MessageEvent) => {
      this.lastActivityTs = Date.now()
      if (this.config.debug) {
        // eslint-disable-next-line no-console
        console.debug('[SSE] generic message', { data: e.data, lastEventId: e.lastEventId })
      }
    }
    this.eventSource.onerror = () => {
      if (this.config.debug) {
        // eslint-disable-next-line no-console
        console.debug('[SSE] onerror', { readyState: this.eventSource && this.eventSource.readyState })
      }
      this.stopWatchingSilence()
      this.markDisconnected()
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        this.scheduleReconnect()
      }
    }
  }

  private markDisconnected (): void {
    this._connected = false
    this.connectionId = null
    this.cancelAllRetries()
    this.markSubscriptionsDisconnected()
  }

  /**
   * Starts with the first `keepalive` of a connection. A connection can stay
   * open for the browser although nothing comes through any more; no `onerror`
   * tells. The check compares with the time of the last event instead of
   * counting its own ticks, so one that fires late (sleep, throttled
   * background tab) still judges correctly.
   */
  private watchSilence (): void {
    if (this.silenceTimer !== null) {
      return
    }
    this.silenceTimer = setInterval(() => {
      const silentMs = Date.now() - this.lastActivityTs
      if (silentMs >= this.config.silenceTimeoutMs) {
        this.replaceSilentConnection(silentMs)
      }
    }, Math.min(5000, this.config.silenceTimeoutMs / 3))
  }

  private stopWatchingSilence (): void {
    if (this.silenceTimer !== null) {
      clearInterval(this.silenceTimer)
      this.silenceTimer = null
    }
  }

  private replaceSilentConnection (silentMs: number): void {
    // Always logged: shows how often a connection dies without an error.
    // eslint-disable-next-line no-console
    console.warn(`[SSE] ${new Date().toISOString()} no event for ${Math.round(silentMs / 1000)} s, reconnecting`)
    this.markDisconnected()
    this.destroyConnection()
    this.ensureConnection()
  }

  private markSubscriptionsDisconnected (): void {
    this.subscriptions.forEach(record => {
      if (record.closed) {
        return
      }
      record.subscription.connected = false
      record.subscription.stale = false
      if (record.staleTimer !== null) {
        clearTimeout(record.staleTimer)
        record.staleTimer = null
      }
    })
  }

  private destroyConnection (): void {
    // Without the connection there is nothing to retry on; the next
    // `connected` event registers every handle anyway.
    this.cancelAllRetries()
    this.stopWatchingSilence()
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.nativeListeners.clear()
  }

  private attachNativeListener (name: string): void {
    if (!this.eventSource || this.nativeListeners.has(name)) {
      return
    }
    const native = (e: MessageEvent) => {
      this.onNamedEvent(name, e)
    }
    this.nativeListeners.set(name, native)
    this.eventSource.addEventListener(name, native as EventListener)
  }

  private detachNativeListener (name: string): void {
    const native = this.nativeListeners.get(name)
    if (!native) {
      return
    }
    this.nativeListeners.delete(name)
    if (this.eventSource) {
      this.eventSource.removeEventListener(name, native as EventListener)
    }
  }

  private onNamedEvent (name: string, e: MessageEvent): void {
    const handlers = this.listeners.get(name)
    if (!handlers || handlers.size === 0) {
      return
    }
    this.lastActivityTs = Date.now()
    let payload: unknown
    try {
      payload = JSON.parse(e.data)
    } catch (err) {
      if (this.config.debug) {
        // eslint-disable-next-line no-console
        console.debug('[SSE] dropping named event with invalid JSON', { name, data: e.data })
      }
      return
    }
    // Copy so a handler removing itself does not disturb the iteration.
    Array.from(handlers).forEach(handler => {
      try {
        handler(payload)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn('SseClient: named event handler failed', name, err)
      }
    })
  }

  /**
   * Listen to a named server event (e.g. `audio-state`) that is not tied to a
   * transport. The handler receives the parsed JSON payload and stays attached
   * across reconnects. Registering the first listener opens the connection the
   * same way the first `registerTransport()` does.
   *
   * `connected` is allowed as a name; the client's own handling of that event
   * runs before any listener.
   */
  public addEventListener (name: string, handler: NamedEventHandler): void {
    let handlers = this.listeners.get(name)
    if (!handlers) {
      handlers = new Set()
      this.listeners.set(name, handlers)
    }
    handlers.add(handler)
    this.attachNativeListener(name)
    this.ensureConnection()
  }

  public removeEventListener (name: string, handler: NamedEventHandler): void {
    const handlers = this.listeners.get(name)
    if (!handlers) {
      return
    }
    handlers.delete(handler)
    if (handlers.size === 0) {
      this.listeners.delete(name)
      this.detachNativeListener(name)
    }
  }

  private scheduleReconnect (): void {
    if (this.reconnectTimer) {
      return
    }
    this.destroyConnection()
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      if (this.hasConsumers()) {
        this.ensureConnection()
      }
    }, this.config.reconnectDelayMs)
  }

  private onConnected (e: MessageEvent): void {
    const data = JSON.parse(e.data)
    this.connectionId = data.connectionId
    this._connected = true
    this.lastActivityTs = Date.now()
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug('[SSE] connected', { connectionId: this.connectionId, reregistering: this.handles.size })
    }

    this.byTransportId.clear()
    this.handles.forEach(record => {
      this.cancelRetry(record)
      record.transportId = null
      this.registerOnServer(record)
    })
  }

  private buildPayloadFromData (data: Record<string, unknown>): TransportUpdate | null {
    const payload: Record<string, unknown> = { ts: data.ts }
    if (data.values !== undefined) {
      payload.values = data.values
      for (const triple of data.values as ValueTriple[]) {
        this.pathCache.set(`${triple.applianceId}:${triple.path}`, triple.value)
      }
    } else if (data.aggregate !== undefined) {
      payload.aggregate = data.aggregate
    } else {
      return null
    }
    return payload as unknown as TransportUpdate
  }

  private dispatchToRecord (record: HandleRecord, payload: TransportUpdate): void {
    record.callback(payload)
    if (record.initialResolve) {
      const resolve = record.initialResolve
      record.initialResolve = null
      record.initialReject = null
      resolve(record.handle)
    }
  }

  private onTransportUpdate (e: MessageEvent): void {
    this.lastActivityTs = Date.now()
    const data = JSON.parse(e.data)
    const transportId: string | undefined = data.transportId
    if (this.config.debug) {
      const knownTransportIds = Array.from(this.byTransportId.keys())
      // eslint-disable-next-line no-console
      console.debug('[SSE] transport-update arrived', {
        transportId,
        matched: transportId ? this.byTransportId.has(transportId) : false,
        valuesCount: Array.isArray(data.values) ? data.values.length : null,
        hasAggregate: data.aggregate !== undefined,
        knownTransportIds
      })
    }
    if (!transportId) {
      return
    }
    const record = this.byTransportId.get(transportId)
    if (!record) {
      this.pendingInitialUpdates.set(transportId, data)
      return
    }

    const payload = this.buildPayloadFromData(data)
    if (!payload) {
      return
    }
    this.dispatchToRecord(record, payload)
  }

  /**
   * Stops a waiting retry and makes an attempt still in flight stale, so its
   * answer is dropped.
   */
  private cancelRetry (record: HandleRecord): void {
    if (record.retryTimer !== null) {
      clearTimeout(record.retryTimer)
      record.retryTimer = null
    }
    record.retryAttempt = 0
    record.registerGeneration++
  }

  private cancelAllRetries (): void {
    this.handles.forEach(record => this.cancelRetry(record))
  }

  private isCurrentAttempt (record: HandleRecord, gen: number, connectionId: string): boolean {
    return gen === record.registerGeneration &&
      this.handles.get(record.handle.id) === record &&
      this.connectionId === connectionId
  }

  private scheduleRegisterRetry (record: HandleRecord, connectionId: string): void {
    const delay = Math.min(
      this.config.registerRetryBaseDelayMs * Math.pow(2, record.retryAttempt),
      this.config.registerRetryMaxDelayMs
    )
    record.retryAttempt++
    record.retryTimer = setTimeout(() => {
      record.retryTimer = null
      if (this.handles.get(record.handle.id) !== record || this.connectionId !== connectionId) {
        return
      }
      this.registerOnServer(record)
    }, delay)
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug('[SSE] register retry scheduled', { handleId: record.handle.id, attempt: record.retryAttempt, delay })
    }
  }

  private async registerOnServer (record: HandleRecord): Promise<void> {
    if (!this.connectionId) {
      return
    }
    const connectionId = this.connectionId
    record.registerGeneration++
    const gen = record.registerGeneration
    const body: Record<string, unknown> = {
      connectionId,
      minInterval: record.spec.minInterval,
      selection: record.spec.selection
    }
    if (record.spec.aggregate) {
      body.aggregate = record.spec.aggregate
    }
    if (record.spec.minValueDelta !== undefined) {
      body.minValueDelta = record.spec.minValueDelta
    }
    let response: { data: unknown }
    try {
      response = await this.config.httpPost(
        this.config.buildRegisterUrl(),
        body,
        this.authHeader()
      )
    } catch (err) {
      if (!this.isCurrentAttempt(record, gen, connectionId)) {
        return
      }
      const retryable = !!this.config.isRetryableRegisterError && this.config.isRetryableRegisterError(err)
      // eslint-disable-next-line no-console
      console.warn('SseClient: registerTransport failed' + (retryable ? ', retrying' : ''), err)
      if (retryable) {
        this.scheduleRegisterRetry(record, connectionId)
        return
      }
      record.retryAttempt = 0
      if (record.initialReject) {
        const reject = record.initialReject
        record.initialResolve = null
        record.initialReject = null
        reject(err instanceof Error ? err : new Error(String(err)))
      }
      return
    }
    if (!this.isCurrentAttempt(record, gen, connectionId)) {
      const staleId = (response.data as { transportId?: string } | null)?.transportId
      if (this.config.debug) {
        // eslint-disable-next-line no-console
        console.debug('[SSE] dropping answer of a superseded register attempt', { handleId: record.handle.id, transportId: staleId })
      }
      // Still the live connection (e.g. the handle was unregistered while the
      // call was in flight): nobody uses that transport, so release it. A
      // transport of an older connection ends with that connection.
      if (staleId && this.connectionId === connectionId) {
        this.pendingInitialUpdates.delete(staleId)
        this.postDeregister(connectionId, staleId)
      }
      return
    }
    record.retryAttempt = 0
    const responseData = response.data as { transportId: string }
    const transportId: string = responseData.transportId
    record.transportId = transportId
    this.byTransportId.set(transportId, record)
    if (this.config.debug) {
      // eslint-disable-next-line no-console
      console.debug('[SSE] registered on server', { handleId: record.handle.id, transportId, selection: record.spec.selection })
    }
    const pending = this.pendingInitialUpdates.get(transportId)
    if (pending !== undefined) {
      this.pendingInitialUpdates.delete(transportId)
      if (this.config.debug) {
        // eslint-disable-next-line no-console
        console.debug('[SSE] replaying buffered initial update', { handleId: record.handle.id, transportId })
      }
      const payload = this.buildPayloadFromData(pending as Record<string, unknown>)
      if (payload) {
        this.dispatchToRecord(record, payload)
      }
    }
  }

  private async deregisterOnServer (record: HandleRecord): Promise<void> {
    if (!this.connectionId || !record.transportId) {
      return
    }
    await this.postDeregister(this.connectionId, record.transportId)
  }

  private async postDeregister (connectionId: string, transportId: string): Promise<void> {
    try {
      await this.config.httpPost(
        this.config.buildDeregisterUrl(),
        { connectionId, transportId },
        this.authHeader()
      )
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('SseClient: deregisterTransport failed', err)
    }
  }

  public async registerTransport (spec: TransportSpec, callback: TransportCallback): Promise<Handle> {
    return this.registerTransportInternal(spec, callback).promise
  }

  // Hands out the handle right away, before the Promise settles, so that
  // subscribe() can unregister it while the registration is still retrying.
  private registerTransportInternal (spec: TransportSpec, callback: TransportCallback): { handle: Handle; promise: Promise<Handle> } {
    const handle: Handle = { id: nextHandleId() }
    const record: HandleRecord = {
      handle,
      spec,
      callback,
      transportId: null,
      initialResolve: null,
      initialReject: null,
      registerGeneration: 0,
      retryTimer: null,
      retryAttempt: 0
    }
    this.handles.set(handle.id, record)
    this.ensureConnection()

    const promise = new Promise<Handle>((resolve, reject) => {
      record.initialResolve = resolve
      record.initialReject = reject
      if (this.connectionId) {
        this.registerOnServer(record)
      }
    })
    return { handle, promise }
  }

  public unregisterTransport (handle: Handle | null | undefined): void {
    if (!handle) {
      return
    }
    const record = this.handles.get(handle.id)
    if (!record) {
      return
    }
    this.cancelRetry(record)
    this.handles.delete(handle.id)
    if (record.transportId) {
      this.byTransportId.delete(record.transportId)
    }
    this.deregisterOnServer(record)
  }

  public getLatestPath (applianceId: number, path: string): unknown | null {
    const key = `${applianceId}:${path}`
    return this.pathCache.has(key) ? this.pathCache.get(key) : null
  }

  private buildSubscriptionShell (spec: SubscriptionSpec): { shell: Subscription; allKeys: string[] } {
    const allKeys = spec.aggregate ? [] : flatKeysForSelection(spec.selection)
    const valuesObj: Record<string, unknown> = {}
    for (const key of allKeys) {
      valuesObj[key] = undefined
    }
    const aggregateObj: SubscriptionAggregate | null = spec.aggregate
      ? { value: null, sampleCount: 0, totalCount: 0 }
      : null
    const shell = this.config.reactivity.observable<Subscription>({
      values: spec.aggregate ? null : valuesObj,
      aggregate: aggregateObj,
      ts: null,
      connected: false,
      stale: false,
      error: null,
      close: () => { /* wired after record construction */ }
    })
    return { shell, allKeys }
  }

  private dispatchToSubscription (record: SubscriptionRecord, payload: TransportUpdate): void {
    if (record.closed) {
      return
    }
    const sub = record.subscription
    if ('values' in payload && sub.values) {
      for (const triple of payload.values) {
        const targetIds = new Set<number>()
        targetIds.add(triple.applianceId)
        if (Array.isArray(triple.representsGroups)) {
          for (const id of triple.representsGroups) {
            targetIds.add(id)
          }
        }
        for (const id of targetIds) {
          if (!record.selectedIds.has(id)) {
            continue
          }
          this.config.reactivity.set(sub.values, `${id}:${triple.path}`, triple.value)
        }
      }
    } else if ('aggregate' in payload && sub.aggregate) {
      sub.aggregate.value = payload.aggregate.value
      sub.aggregate.sampleCount = payload.aggregate.sampleCount
      sub.aggregate.totalCount = payload.aggregate.totalCount
    }
    sub.ts = payload.ts
    sub.stale = false
    if (!sub.connected) {
      sub.connected = true
    }
    if (record.staleTimer !== null) {
      clearTimeout(record.staleTimer)
    }
    record.staleTimer = setTimeout(() => {
      if (!record.closed && record.subscription.connected) {
        record.subscription.stale = true
      }
    }, 2 * record.spec.minInterval)
  }

  private armCloseForSubscription (record: SubscriptionRecord): void {
    if (record.closed) {
      return
    }
    record.closed = true
    record.generation++
    if (record.staleTimer !== null) {
      clearTimeout(record.staleTimer)
      record.staleTimer = null
    }
    if (record.handle !== null) {
      this.unregisterTransport(record.handle)
      record.handle = null
    }
    this.subscriptions.delete(record)
    const sub = record.subscription
    if (sub.values) {
      for (const key of Object.keys(sub.values)) {
        sub.values[key] = undefined
      }
    }
    if (sub.aggregate) {
      sub.aggregate.value = null
      sub.aggregate.sampleCount = 0
      sub.aggregate.totalCount = 0
    }
    sub.connected = false
    sub.stale = false
  }

  public subscribe (spec: SubscriptionSpec): Subscription {
    const { shell, allKeys } = this.buildSubscriptionShell(spec)
    const record: SubscriptionRecord = {
      subscription: shell,
      spec,
      handle: null,
      transportId: null,
      generation: 0,
      staleTimer: null,
      closed: false,
      allKeys,
      selectedIds: selectedIdsForSelection(spec.selection)
    }
    this.subscriptions.add(record)
    shell.close = () => this.armCloseForSubscription(record)

    const gen = record.generation
    const cb: TransportCallback = (payload) => {
      if (record.closed || gen !== record.generation) {
        return
      }
      this.dispatchToSubscription(record, payload)
    }
    const { handle, promise } = this.registerTransportInternal(spec, cb)
    // Known before the registration settles: close() unregisters it even while
    // the registration is still being retried.
    record.handle = handle
    promise
      .then(() => {
        if (record.closed || gen !== record.generation) {
          this.unregisterTransport(handle)
          return
        }
        const handleRecord = this.handles.get(handle.id)
        record.transportId = handleRecord ? handleRecord.transportId : null
      })
      .catch(err => {
        if (!record.closed) {
          record.subscription.error = err instanceof Error ? err : new Error(String(err))
        }
      })
    return shell
  }
}
