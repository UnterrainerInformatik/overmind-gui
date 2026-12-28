// Why a load failed, for the error states of every list (openspec change
// `kiosk-states-lists-and-popups`, design D2). No imports on purpose, so
// tests/unit/run.js can load this file in plain node.

export type LoadErrorKind = 'timeout' | 'offline' | 'server' | 'cancelled' | 'unknown'

export interface LoadError {
  kind: LoadErrorKind;
  /** HTTP status of a server answer. */
  status?: number;
  /** The sentence the server sent with its error, when it sent one. */
  serverMessage?: string;
}

/**
 * True when the server answered, whatever the status. axios 0.27 puts the
 * request itself (status 0) into `response` on a network error, so the mere
 * presence of `response` does not tell.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function hasAnswer (err: any): boolean {
  return err != null && err.response != null && err.response.status !== 0
}

/**
 * The kind of a raw axios failure, as `axiosUtils.appendErrorCatcher` sees it:
 * a call the client restart cancelled, a time limit without answer, no answer
 * at all, or an answer with an error status.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function kindOfRequestError (err: any, cancelled = false): LoadErrorKind {
  if (cancelled || (err != null && err.code === 'ERR_CANCELED')) {
    return 'cancelled'
  }
  if (err == null) {
    return 'unknown'
  }
  if (hasAnswer(err)) {
    return 'server'
  }
  if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT' ||
    (typeof err.message === 'string' && /timeout/i.test(err.message))) {
    return 'timeout'
  }
  if (err.isAxiosError) {
    return 'offline'
  }
  return 'unknown'
}

/**
 * What a list shows for something a load threw: the error `axiosUtils` rejects
 * with carries `kind`, `status` and `serverReason`; a raw axios error (a call
 * past axiosUtils, such as Double Take's) is classified here; anything else
 * is unknown.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toLoadError (e: any): LoadError {
  if (e == null) {
    return { kind: 'unknown' }
  }
  const raw = e.kind === undefined
  const candidate = raw ? kindOfRequestError(e, !!e.cancelled) : e.kind
  const kind: LoadErrorKind = ['timeout', 'offline', 'server', 'cancelled', 'unknown'].includes(candidate) ? candidate : 'unknown'
  const result: LoadError = { kind }
  if (kind !== 'server') {
    return result
  }
  const status = typeof e.status === 'number' ? e.status : (e.response && typeof e.response.status === 'number' ? e.response.status : undefined)
  if (status !== undefined) {
    result.status = status
  }
  const data = raw && e.response ? e.response.data : null
  const message = raw ? (data && (data.reason || data.message)) : e.serverReason
  if (typeof message === 'string' && message.trim() !== '') {
    result.serverMessage = message.trim()
  }
  return result
}

/** True when the load was cancelled by connection recovery: not an error state. */
export function isCancelled (e: unknown): boolean {
  return toLoadError(e).kind === 'cancelled'
}

/**
 * The error a list keeps after a failed load. A cancelled call (the client
 * restart after a stalled call) says nothing new about the server, so it does
 * not replace an error already shown - the time-out that caused the restart
 * stays on screen instead of turning back into placeholders.
 */
export function nextError<T> (previous: T | null, error: T): T | null {
  return previous && isCancelled(error) ? previous : error
}

/** The text key of the reason; its one parameter is `status`. */
export function reasonKey (error: LoadError): string {
  switch (error.kind) {
    case 'timeout':
      return 'listState.reason.timeout'
    case 'offline':
      return 'listState.reason.offline'
    case 'server':
      return error.status != null ? 'listState.reason.server' : 'listState.reason.serverNoStatus'
    default:
      return 'listState.reason.unknown'
  }
}

/**
 * The reason as one sentence: the translated text and, for a server error, the
 * server's own message after it. `t` is `$t` of the calling component.
 */
export function reasonText (error: LoadError, t: (key: string, params?: object) => string): string {
  const text = t(reasonKey(error), { status: error.status })
  return error.serverMessage ? `${text}: ${error.serverMessage}` : text
}
