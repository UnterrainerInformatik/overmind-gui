## ADDED Requirements

### Requirement: Retry a registration after a temporary failure

When `POST /sse/transports/register` for an active handle fails for a temporary reason, the client SHALL try that registration again on the same SSE connection, with a pause that doubles after every failed attempt, starting at 1 s and capped at 30 s. Which failures are temporary SHALL be decided by the integration (a config hook), not by the library; without such a hook no failure is temporary and the client SHALL behave as before (no retry).

While the retries run, the handle's `registerTransport()` Promise SHALL stay pending and SHALL NOT reject, and a subscription's `sub.error` SHALL stay `null`. A failure that is not temporary SHALL end the retries and SHALL reject the Promise (or set `sub.error`) exactly as a first failure does today.

The retries SHALL stop when the handle is unregistered or its subscription closed, and when the SSE connection drops or a new `connected` event arrives; in the latter case the existing re-registration of every active transport takes over. An answer to an attempt that has been superseded in this way SHALL be ignored, so that a handle never ends up with two server-side transports through a retry.

#### Scenario: Register call cancelled by the client restart

- **GIVEN** the SSE connection is open and recently active
- **AND** a `POST /sse/transports/register` for handle A is in flight
- **WHEN** the REST client is restarted and cancels that call
- **THEN** the client sends `POST /sse/transports/register` for A again about 1 s later, with the same `connectionId` and spec
- **AND** once it succeeds, A receives `transport-update` events as before
- **AND** A's `registerTransport()` Promise resolves with the initial update and never rejects

#### Scenario: Server restarting

- **GIVEN** the SSE connection is still open
- **WHEN** register calls for handle A answer 503 three times and then succeed
- **THEN** the client tries again after about 1 s, 2 s and 4 s
- **AND** stops trying after the success

#### Scenario: Pause is capped

- **WHEN** register calls for handle A keep failing without an answer
- **THEN** the pause between two attempts SHALL NOT exceed 30 s

#### Scenario: Final failure is not retried

- **WHEN** a register call for handle A answers 400 (for example an invalid `minValueDelta`)
- **THEN** the client does not try again
- **AND** A's `registerTransport()` Promise rejects (for a subscription, `sub.error` is set)

#### Scenario: Unregister stops the retries

- **GIVEN** handle A is waiting for its next retry
- **WHEN** the consumer unregisters A (or closes its subscription)
- **THEN** no further register call is sent for A

#### Scenario: Reconnect takes over

- **GIVEN** handle A is waiting for its next retry
- **WHEN** the SSE connection reconnects and a new `connected` event arrives
- **THEN** A is registered once with the new `connectionId` through the normal re-registration
- **AND** the pending retry for the old connection is dropped

#### Scenario: Late answer of a superseded attempt

- **GIVEN** a register call for handle A on the old connection is still in flight when the new `connected` event arrives
- **WHEN** that old call answers with a `transportId` after A was registered on the new connection
- **THEN** the client ignores that answer and A keeps the `transportId` of the new connection

## MODIFIED Requirements

### Requirement: Singleton transport client service

The system SHALL provide a portable, instantiable `SseClient` class in `src/lib/sse-client/sseClient.ts`, and SHALL expose a module-level singleton of it from `src/utils/sseClient.ts` via a `SseClient.getInstance()` static accessor. The library class SHALL have no hard-coded dependency on Vue, axios, or a Vuex store; instead, it SHALL accept all framework-specific and project-specific integration points through its constructor-supplied `SseClientConfig` object (URL builders, auth header provider, HTTP POST adapter, reactivity adapter, debug flag, reconnect delay). The overmind-gui wrapper at `src/utils/sseClient.ts` SHALL construct exactly one instance using this project's Vue 2 reactivity, its managed REST client (`axiosUtils`), and its Vuex `rest/config` / `keycloak/token` getters, and SHALL re-export that instance as the singleton that every component consumes via `SseClient.getInstance()`. The wrapper SHALL also re-export the public type surface of the library (e.g. `Subscription`, `SubscriptionSpec`, `TransportSpec`, `ValueTriple`, `Handle`) so existing consumer imports from `@/utils/sseClient` continue to resolve.

#### Scenario: Singleton access

- **WHEN** multiple components import and call `SseClient.getInstance()` from `@/utils/sseClient`
- **THEN** they all receive the same instance
- **AND** that instance is an instance of the core class defined in `src/lib/sse-client/sseClient.ts`

#### Scenario: Library class is instantiable independently of the wrapper

- **WHEN** a consumer imports the core class from `@/lib/sse-client` and calls `new SseClient(config)` with a valid `SseClientConfig`
- **THEN** the returned object is a fully-functional `SseClient` that honors every requirement of this capability when exercised through its public methods
- **AND** no reference to `Vue`, `axios`, or the Vuex store is required at the call site

#### Scenario: Library has no hard framework imports

- **WHEN** the files under `src/lib/sse-client/` are examined for top-level `import` statements
- **THEN** no file imports from `vue`, `axios`, `@/store`, `@/utils/objectUtils`, or any other project-specific module
- **AND** the only imports permitted are from TypeScript standard lib types and from sibling files inside `src/lib/sse-client/`

#### Scenario: Wrapper provides overmind-gui-specific integration

- **WHEN** `src/utils/sseClient.ts` constructs its singleton
- **THEN** the `SseClientConfig` it passes uses `axiosUtils.rawPost` as its `httpPost` adapter, so register and deregister calls get the REST client's time limit, its cancellation on a client restart and its stall reporting
- **AND** its `buildSseUrl` / `buildRegisterUrl` / `buildDeregisterUrl` read from Vuex `rest/config` getters
- **AND** its `authHeader` reads from the Vuex `keycloak/token` getter
- **AND** its `reactivity` is the Vue 2 adapter produced by `createVue2Adapter(Vue)` from `@/lib/sse-client/reactivity`
- **AND** it tells the library which register failures are temporary: a call cancelled by the client restart, a call without any answer from the server (network error, time limit), and HTTP 502, 503 and 504

### Requirement: Subscription error is surfaced via a reactive field

If server-side registration for a subscription fails for good (an HTTP error from `POST /sse/transports/register` that is not temporary, or any other final rejection inside the registration path), the subscription SHALL NOT throw and SHALL NOT reject any Promise (it returned none). Instead, the error SHALL be captured into `sub.error: Error | null`. `sub.connected` SHALL remain `false` and `sub.ts` SHALL remain `null`.

`sub.error` SHALL be `null` before any error, and SHALL retain its value until `close()` is called (which clears it by marking the subscription terminal).

#### Scenario: Failed registration surfaces as sub.error

- **WHEN** a consumer calls `subscribe(spec)` and `POST /sse/transports/register` rejects with HTTP 500
- **THEN** `sub.error` becomes a non-null `Error` reflecting the failure
- **AND** `sub.connected` is `false`
- **AND** `sub.ts` is `null`
- **AND** no exception propagates out of `subscribe()`

#### Scenario: Temporary failure does not surface as sub.error

- **WHEN** a consumer calls `subscribe(spec)` and the first `POST /sse/transports/register` gets no answer within its time limit
- **AND** the retry a moment later succeeds
- **THEN** `sub.error` stays `null` the whole time
- **AND** `sub.connected` becomes `true` once the initial `transport-update` has arrived
