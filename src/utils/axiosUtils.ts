import store from '@/store'
import axios, { AxiosInstance, AxiosRequestConfig, AxiosRequestHeaders } from 'axios'
import { singleton as log } from '@/utils/loggingUtils'
import { singleton as objectUtils } from '@/utils/objectUtils'
import { singleton as recovery } from '@/utils/connectionRecovery'
import { hasAnswer, kindOfRequestError } from '@/utils/loadError'

/** Time limit of a call that gets no answer, unless the call names its own. */
export const DEFAULT_TIMEOUT_MS = 10000
/** Time limit for calls that take long on purpose (camera/node tests, appliance reload). */
export const LONG_TIMEOUT_MS = 60000
/** Time limit of the health check that follows a client restart. */
export const HEALTH_TIMEOUT_MS = 5000

export interface CallOptions {
  /** Time limit of this call in ms; DEFAULT_TIMEOUT_MS when left out. */
  timeoutMs?: number;
  /**
   * Error statuses that are an answer of this route, not a failure. The call
   * then resolves with `{ status, data }`, also for a 2xx, and logs nothing.
   * Its request body is taken off every error, because an axios error carries
   * the whole request (openspec change `kiosk-intrusion-alarm-vacation-and-pin`,
   * D5). POST only.
   */
  answerStatuses?: number[];
}

/** What a call with `answerStatuses` resolves with. */
export interface StatusAnswer {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export class AxiosUtils {
  private static instanceField: AxiosUtils

  // The page's own REST client (openspec change `recover-unresponsive-page`).
  // Every call reads `client`/`controller` at the moment it goes out, so
  // `restart()` can swap both without the callers noticing.
  private client: AxiosInstance = axios.create({ timeout: DEFAULT_TIMEOUT_MS })
  private controller: AbortController = new AbortController()

  public static getInstance () {
    if (!this.instanceField) {
      this.instanceField || (this.instanceField = new AxiosUtils())
    }
    return this.instanceField
  }

  private buildBaseUrl (server: string): string {
    const config = objectUtils.getDeepProperty(server, store.getters['rest/config'].servers)
    return `${config.protocol}://${config.address}:${config.port}`
  }

  private provideData (dataProvider: () => object | string): null | string | object {
    if (dataProvider !== null) {
      if (typeof dataProvider === 'string') {
        return store.getters[dataProvider]
      } else {
        return dataProvider()
      }
    }
    return null
  }

  private getAuthorizationHeader (): AxiosRequestHeaders {
    const token = store.getters['keycloak/token']
    if (token == null || token === undefined || token === '') {
      return {}
    }
    return { Authorization: 'Bearer ' + token }
  }

  private requestConfig (options?: CallOptions, extra?: AxiosRequestConfig): AxiosRequestConfig {
    const config: AxiosRequestConfig = Object.assign({
      headers: Object.assign({}, this.getAuthorizationHeader()),
      signal: this.controller.signal
    }, extra || {})
    if (options != null && options.timeoutMs != null) {
      config.timeout = options.timeoutMs
    }
    if (options != null && options.answerStatuses != null) {
      const answers = options.answerStatuses
      config.validateStatus = status => (status >= 200 && status < 300) || answers.includes(status)
    }
    return config
  }

  /**
   * Cancels every call still in flight and continues with a fresh client.
   * The cancelled calls fail with `error.cancelled = true` and do not count as
   * stalls. JavaScript cannot close the browser's sockets; cancelling frees
   * the request slots, which is what blocks every later call.
   */
  public restart (): void {
    const old = this.controller
    this.controller = new AbortController()
    this.client = axios.create({ timeout: DEFAULT_TIMEOUT_MS })
    old.abort()
  }

  /**
   * True when the server answers `/health` within HEALTH_TIMEOUT_MS. Goes past
   * the error catcher on purpose: a failing health check is the ladder's
   * question, not a new stall.
   */
  public async checkHealth (server = 'uinf'): Promise<boolean> {
    try {
      const path = objectUtils.getDeepProperty('application.health', store.getters['rest/config'].endpoint)
      await this.client.get(this.buildBaseUrl(server) + path, this.requestConfig({ timeoutMs: HEALTH_TIMEOUT_MS }))
      return true
    } catch (e) {
      return false
    }
  }

  /**
   * A POST to an absolute URL through the managed client, for callers that
   * build their own URL and headers (the SSE transport register/deregister).
   * Gets the time limit, the cancellation and the stall reporting like every
   * other call; answers axios' raw response.
   */
  public async rawPost (url: string, body: any, headers?: Record<string, string>, options?: CallOptions): Promise<any> {
    const config = this.requestConfig(options)
    config.headers = Object.assign({}, headers || {})
    return this.appendErrorCatcher(this.client.post(url, body, config))
  }

  private async internalGet (server: string, endpointPath: string, isList: boolean, options?: CallOptions): Promise<object | null> {
    // console.log(buildBaseUrl(server) + endpointPath)
    return this.client
      .get(this.buildBaseUrl(server) + endpointPath, this.requestConfig(options))
      .then(response => {
        if (response === undefined || response == null) {
          throw new Error('Response was null or undefined.')
        }
        const entries = response.data.entries
        if (isList && entries !== undefined && entries == null) {
          throw new Error(`Entries of response was null on call to ${server}${endpointPath}.`)
        }
        return response.data
      })
  }

  private async internalDelete (server: string, endpointPath: string, dataProvider: () => object = () => ({}), options?: CallOptions): Promise<any> {
    // console.log(buildBaseUrl(server) + endpointPath)
    return this.client
      .delete(this.buildBaseUrl(server) + endpointPath, this.requestConfig(options, {
        data: this.provideData(dataProvider)
      }))
      .then(response => {
        return response.data
      })
  }

  private async internalPut (server: string, endpointPath: string, dataProvider, options?: CallOptions): Promise<any> {
    // console.log(buildBaseUrl(server) + endpointPath)
    return this.client
      .put(this.buildBaseUrl(server) + endpointPath, this.provideData(dataProvider), this.requestConfig(options))
      .then(response => {
        if (response === undefined || response == null) {
          throw new Error('Response was null or undefined.')
        }
        return response.data
      })
  }

  private async internalPatch (server: string, endpointPath: string, dataProvider, options?: CallOptions): Promise<any> {
    // console.log(buildBaseUrl(server) + endpointPath)
    return this.client
      .patch(this.buildBaseUrl(server) + endpointPath, this.provideData(dataProvider), this.requestConfig(options))
      .then(response => {
        if (response === undefined || response == null) {
          throw new Error('Response was null or undefined.')
        }
        return response.data
      })
  }

  private async internalPost (server: string, endpointPath: string, dataProvider, options?: CallOptions): Promise<any> {
    // console.log(buildBaseUrl(server) + endpointPath)
    return this.client
      .post(this.buildBaseUrl(server) + endpointPath, this.provideData(dataProvider), this.requestConfig(options))
      .then(response => {
        if (response === undefined || response == null) {
          throw new Error('Response was null or undefined.')
        }
        if (options != null && options.answerStatuses != null) {
          return { status: response.status, data: response.data }
        }
        return response.data
      })
      .catch(err => {
        if (options != null && options.answerStatuses != null && err != null && err.config != null) {
          delete err.config.data
        }
        throw err
      })
  }

  public appendErrorCatcher (wrapped: Promise<any>): Promise<any> {
    return wrapped.then(response => {
      recovery.reportSuccess()
      return response
    }, err => {
      // A call the client restart cancelled: passed on as an error, but it is
      // neither a stall (the restart would trigger itself) nor worth a toast.
      const cancelled = axios.isCancel(err) || (err != null && err.code === 'ERR_CANCELED')
      if (cancelled) {
        const error: any = new Error('Internal Error.')
        error.cancelled = true
        error.kind = 'cancelled'
        error.serverMessage = 'canceled'
        error.serverReason = null
        error.status = err
        throw error
      }
      // No answer at all (time limit, network error): the page may be stuck.
      // An HTTP error status means the server is reachable - no stall.
      if (err != null && err.isAxiosError && !hasAnswer(err)) {
        recovery.reportStall()
      }
      let status = err
      if (hasAnswer(err)) {
        status = err.response.status
      }
      let msg = err.message
      const data = hasAnswer(err) ? err.response.data : null
      // `reason` first: a refused write answers `{"reason": "..."}` across
      // /setup/nodes, /setup/cameras and every route that follows the house
      // shape, and a route sending both means the reason to be the specific
      // one. `message` stays as the framework's own text, so a failure that
      // carries no reason still reaches the log and the generic dialogs.
      if (data != null && data.reason != null) {
        msg = data.reason
      } else if (data != null && data.message != null) {
        msg = data.message
      }
      log.error(msg, 'communication', status)
      // The sentence the server sent is what a form has to put on screen when a
      // write is refused - a Frigate key already used on that node, a node that
      // still holds cameras - so it travels on the error instead of being
      // dropped with it. The property keeps the name `serverMessage`: every
      // reader already uses it. The thrown error's own message stays
      // 'Internal Error.', so callers that only read that are unaffected.
      const error: any = new Error('Internal Error.')
      error.serverMessage = msg
      // The same sentence, but null where the body carried none - a bare 500
      // leaves `serverMessage` holding axios' own "Request failed with status
      // code 500", which a caller that words that case itself must not show.
      error.serverReason = data != null ? (data.reason != null ? data.reason : (data.message != null ? data.message : null)) : null
      error.status = status
      // Why it failed, for the error state of a list (`loadError.ts`).
      error.kind = kindOfRequestError(err)
      throw error
    })
  }

  private async internalRestCall (restCallPromise: Promise<any>): Promise<any> {
    return this.appendErrorCatcher(restCallPromise.then(response => {
      // console.log(response)
      return response
    }))
  }

  /**
   * Send a GET retrieving the response from the server.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param additionalQueryParams a string containing additional query parameters (like 'scanId=5&searchName=hallo' for example)
   * @param options per-call settings, such as a longer time limit
   */
  public async getResponse (server: string, endpointPath: string, additionalQueryParams?: string, options?: CallOptions): Promise<any> {
    return this.internalRestCall(this.internalGet(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}${additionalQueryParams != null ? '?' + additionalQueryParams : ''}`, false, options))
  }

  /**
   * Send a GET retrieving a data-object represented by an ID from the server.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param id the ID of the object to retrieve
   */
  public async getById (server: string, endpointPath: string, id: string | number): Promise<any> {
    return this.internalRestCall(this.internalGet(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}/${id}`, false))
  }

  /**
   * Send a GET retrieving a list of data-objects from the server.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param size the size of a single page of the list
   * @param offset the number of pages to omit before returning the list
   * @param additionalQueryParams a string containing additional query parameters (like 'scanId=5&searchName=hallo' for example)
   */
  public async getList (server: string, endpointPath: string, size?: number, offset?: number, additionalQueryParams?: string, options?: CallOptions): Promise<any> {
    return this.internalRestCall(this.internalGet(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}?size=${size || Number.MAX_SAFE_INTEGER}&offset=${offset || 0}${additionalQueryParams != null ? '&' + additionalQueryParams : ''}`, true, options))
  }

  /**
   * Sends a DEL request to the server for the object with the given ID.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param id the ID of the object to retrieve
   */
  public async del (server: string, endpointPath: string, id: string | number): Promise<any> {
    return this.internalRestCall(this.internalDelete(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}/${id}`))
  }

  /**
   * Sends a PUT request to the server for the object with the given ID.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param id the ID of the object to retrieve
   * @param dataProvider path to a vuex-getter or function that will be called in order to get the body for the call
   */
  public async put (server: string, endpointPath: string, id: string | number, dataProvider: () => object): Promise<any> {
    return this.internalRestCall(this.internalPut(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}/${id}`, dataProvider))
  }

  /**
   * Sends a POST request to the server for the object with the given ID.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param dataProvider path to a vuex-getter or function that will be called in order to get the body for the call
   */
  public async post (server: string, endpointPath: string, dataProvider: (() => object) | null, options?: CallOptions): Promise<any> {
    return this.internalRestCall(this.internalPost(server, `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}`, dataProvider, options))
  }

  /**
   * Fills the `{...}` placeholders of an endpoint definition. The CRUD helpers
   * above only ever address a collection or one entry by a trailing ID; the
   * camera endpoints hang actions and media off a single entry
   * ('/setup/cameras/{id}/test', '/cameras/{id}/events/{eventId}/clip.mp4').
   */
  private resolveEndpoint (endpointPath: string, params: object): string {
    let path = `${objectUtils.getDeepProperty(endpointPath, store.getters['rest/config'].endpoint)}`
    Object.keys(params).forEach(key => {
      path = path.replace(`{${key}}`, encodeURIComponent(`${params[key]}`))
    })
    return path
  }

  /**
   * Sends a POST to an endpoint whose path carries IDs *inside* it.
   *
   * A path with one placeholder is the common case and takes the bare id
   * ('/setup/cameras/{id}/test'); a path that names more than one takes them as
   * an object ('/cameras/{id}/events/{eventId}/archive'). Anything that is not
   * an object keeps meaning `{ id }`, so the two existing callers are
   * unaffected. Deliberately the same method rather than a second one beside
   * it: `getFromPath` and `postToPath` should keep answering the same question.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param idOrParams the ID of the object the action applies to, or values for the path's `{...}` placeholders
   * @param dataProvider path to a vuex-getter or function that will be called in order to get the body for the call
   */
  public async postToPath (server: string, endpointPath: string, idOrParams: string | number | object, dataProvider: () => object, options?: CallOptions): Promise<any> {
    const params = idOrParams !== null && typeof idOrParams === 'object' ? idOrParams : { id: idOrParams }
    return this.internalRestCall(this.internalPost(server, this.resolveEndpoint(endpointPath, params), dataProvider, options))
  }

  /**
   * Sends a PUT to an endpoint whose path carries IDs inside it. `put()` above
   * only appends an id to a collection path; the audio routes set one field of
   * a room or target ('/audio/rooms/{roomId}/grouped').
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param params values for the path's `{...}` placeholders
   * @param dataProvider path to a vuex-getter or function that will be called in order to get the body for the call
   */
  public async putToPath (server: string, endpointPath: string, params: object, dataProvider: () => object): Promise<any> {
    return this.internalRestCall(this.internalPut(server, this.resolveEndpoint(endpointPath, params), dataProvider))
  }

  /**
   * Sends a PATCH to an endpoint whose path carries IDs inside it. The audio
   * library renames a playlist with a PATCH ('/audio/playlists/{playlistId}'),
   * the first route in this codebase to use that verb.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param params values for the path's `{...}` placeholders
   * @param dataProvider path to a vuex-getter or function that will be called in order to get the body for the call
   */
  public async patchToPath (server: string, endpointPath: string, params: object, dataProvider: () => object): Promise<any> {
    return this.internalRestCall(this.internalPatch(server, this.resolveEndpoint(endpointPath, params), dataProvider))
  }

  /**
   * Sends a GET to an endpoint whose path carries IDs inside it.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param params values for the path's `{...}` placeholders
   * @param additionalQueryParams a string containing additional query parameters (like 'limit=30&label=person')
   */
  public async getFromPath (server: string, endpointPath: string, params: object, additionalQueryParams?: string): Promise<any> {
    const path = `${this.resolveEndpoint(endpointPath, params)}${additionalQueryParams ? '?' + additionalQueryParams : ''}`
    return this.internalRestCall(this.internalGet(server, path, false))
  }

  /**
   * Sends a DELETE to an endpoint whose path carries IDs inside it. `del()`
   * above can only append an id to a collection path, which a route naming an
   * event inside a camera ('/cameras/{id}/events/{eventId}') cannot be
   * addressed with - and building that URL in the service would be the first
   * place in this codebase where a service assembles a path by hand.
   * `void` rather than the `any` its siblings answer with, because a DELETE on
   * this contract answers 204 and there is no body to hand on.
   * A body is rare on a DELETE but the audio library's track removal needs one
   * ('/audio/playlists/{playlistId}/tracks' with `{positions}`); without a
   * `dataProvider` the body stays the empty object every caller sent before.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param params values for the path's `{...}` placeholders
   * @param dataProvider function that will be called in order to get the body for the call; `{}` when omitted
   */
  public async deleteFromPath (server: string, endpointPath: string, params: object, dataProvider?: () => object): Promise<void> {
    return this.internalRestCall(this.internalDelete(server, this.resolveEndpoint(endpointPath, params), dataProvider))
  }

  /**
   * The absolute URL of such an endpoint, for the places that need a URL rather
   * than a call - an `<img src>` or a `<video src>` the browser fetches itself.
   * @param server name of the rest/config/servers property to use
   * @param endpointPath path to the correct endpoint-definition starting from rest/config/endpoint/
   * @param params values for the path's `{...}` placeholders
   */
  public urlFor (server: string, endpointPath: string, params: object): string {
    return this.buildBaseUrl(server) + this.resolveEndpoint(endpointPath, params)
  }

  /** The absolute base URL of a server, without any endpoint path. */
  public baseUrlOf (server: string): string {
    return this.buildBaseUrl(server)
  }
}

export const singleton = AxiosUtils.getInstance()
