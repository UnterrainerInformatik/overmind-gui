export type AggregateOp = 'sum' | 'avg'

export interface PerApplianceSelection {
  applianceId: number;
  paths: string[];
}

export type SelectionShape =
  | { applianceIds: number[]; paths: string[] }
  | { perAppliance: PerApplianceSelection[] }

export interface TransportSpec {
  minInterval: number;
  selection: SelectionShape;
  aggregate?: { op: AggregateOp };
  minValueDelta?: number;
}

export interface ValueTriple {
  applianceId: number;
  path: string;
  value: unknown;
  representsGroups?: number[];
}

export interface ValuesPayload {
  values: ValueTriple[];
  ts: string;
}

export interface AggregatePayload {
  aggregate: {
    op: AggregateOp;
    value: number | null;
    sampleCount: number;
    totalCount: number;
  };
  ts: string;
}

export type TransportUpdate = ValuesPayload | AggregatePayload

export type TransportCallback = (payload: TransportUpdate) => void

export type NamedEventHandler = (payload: unknown) => void

export interface Handle {
  id: string;
}

export type SubscriptionSpec = TransportSpec

export interface SubscriptionAggregate {
  value: number | null;
  sampleCount: number;
  totalCount: number;
}

export interface Subscription {
  values: Record<string, unknown> | null;
  aggregate: SubscriptionAggregate | null;
  ts: string | null;
  connected: boolean;
  stale: boolean;
  error: Error | null;
  close: () => void;
}

export type HttpPost = (
  url: string,
  body: unknown,
  headers: Record<string, string>
) => Promise<{ data: unknown }>

export interface ReactivityAdapter {
  observable<T extends object>(obj: T): T;
  set<T extends object>(obj: T, key: string, value: unknown): void;
}

export interface SseClientConfig {
  buildSseUrl: () => string;
  buildRegisterUrl: () => string;
  buildDeregisterUrl: () => string;
  authHeader?: () => Record<string, string>;
  httpPost: HttpPost;
  reactivity?: ReactivityAdapter;
  debug?: boolean;
  reconnectDelayMs?: number;
  /**
   * Replaces an open connection that brought no event at all for this long.
   * Watched only once the server has sent its `keepalive` event on that
   * connection, so a server without it is never reconnected for silence.
   * Default 45000 (three missed signs of life at 15 s).
   */
  silenceTimeoutMs?: number;
  /**
   * Decides whether a failed `POST` to the register URL is temporary (no
   * answer, cancelled, server restarting) and worth trying again on the same
   * connection. Absent: no failure is temporary and nothing is retried.
   */
  isRetryableRegisterError?: (err: unknown) => boolean;
  /** Pause before the first retry of a registration; doubles per attempt. Default 1000. */
  registerRetryBaseDelayMs?: number;
  /** Upper bound of the pause between two registration attempts. Default 30000. */
  registerRetryMaxDelayMs?: number;
}
