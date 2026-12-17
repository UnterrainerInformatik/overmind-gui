import Vue from 'vue'
import store from '@/store'
import { singleton as objectUtils } from '@/utils/objectUtils'
import { singleton as axiosUtils } from '@/utils/axiosUtils'
import {
  SseClient as CoreSseClient,
  createVue2Adapter
} from '@/lib/sse-client'
import type { HttpPost } from '@/lib/sse-client'

function serverConfig (): { protocol: string; address: string; port: string } {
  return objectUtils.getDeepProperty('uinf', store.getters['rest/config'].servers)
}

function endpoint (key: string): string {
  return objectUtils.getDeepProperty(key, store.getters['rest/config'].endpoint)
}

function buildUrl (endpointKey: string): string {
  const c = serverConfig()
  return `${c.protocol}://${c.address}:${c.port}${endpoint(endpointKey)}`
}

// Through the page's managed REST client, so the register/deregister calls get
// the time limit, the cancellation on restart and the stall reporting too.
const httpPost: HttpPost = async (url, body, headers) => {
  const response = await axiosUtils.rawPost(url, body, headers)
  return { data: response.data }
}

// Temporary, so worth another register attempt on the same connection: a call
// the client restart cancelled, a call without any answer (network error,
// time limit; axiosUtils then leaves the axios error in `status`), and the
// answers nginx/the backend give while restarting. Everything else (4xx, 500)
// is final.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isRetryableRegisterError (err: any): boolean {
  return !!err && (
    err.cancelled === true ||
    typeof err.status !== 'number' ||
    [502, 503, 504].includes(err.status)
  )
}

const singletonInstance = new CoreSseClient({
  buildSseUrl: () => buildUrl('sseAppliances'),
  buildRegisterUrl: () => buildUrl('sseTransportsRegister'),
  buildDeregisterUrl: () => buildUrl('sseTransportsDeregister'),
  authHeader: (): Record<string, string> => {
    const token = store.getters['keycloak/token']
    return token ? { Authorization: 'Bearer ' + token } : {}
  },
  httpPost,
  reactivity: createVue2Adapter(Vue),
  isRetryableRegisterError
})

export const SseClient = {
  getInstance (): CoreSseClient {
    return singletonInstance
  }
}

export const singleton = singletonInstance

export type {
  AggregateOp,
  PerApplianceSelection,
  SelectionShape,
  TransportSpec,
  ValueTriple,
  ValuesPayload,
  AggregatePayload,
  TransportUpdate,
  TransportCallback,
  NamedEventHandler,
  Handle,
  SubscriptionSpec,
  SubscriptionAggregate,
  Subscription,
  HttpPost,
  ReactivityAdapter,
  SseClientConfig
} from '@/lib/sse-client'
