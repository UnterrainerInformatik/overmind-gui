## ADDED Requirements

### Requirement: A silent connection is replaced

The server SHALL send a sign of life that the page can see on every live connection at least every 15 seconds. When an open connection has brought no event at all for 45 seconds, the client SHALL report itself as disconnected, close that connection, open a new one and register every active transport again, without any action by the user. Any event SHALL count as a sign of life. On a connection that has never brought the sign of life (an older server), silence SHALL NOT cause a reconnect.

#### Scenario: Connection dies silently
- **WHEN** a connection stays open but brings nothing for 45 seconds
- **THEN** the client SHALL be reported as disconnected and SHALL open a new connection
- **AND** all active transports SHALL receive values again

#### Scenario: Quiet house
- **WHEN** no appliance changes for 10 minutes and the signs of life arrive
- **THEN** the connection SHALL be kept

#### Scenario: Laptop wakes up
- **WHEN** the computer wakes up after an hour of sleep with a dead connection
- **THEN** a new connection SHALL be opened without a reload of the page

#### Scenario: Older server
- **WHEN** the server never sends the sign of life
- **THEN** the client SHALL NOT reconnect because of silence
