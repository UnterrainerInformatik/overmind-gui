## ADDED Requirements

### Requirement: The observation survives a slow source

The server SHALL wait up to 30 seconds for the weather source's current observation and SHALL try once more after a timeout or a server error of the source. A slow or failed request for the hourly rain SHALL NOT prevent the update of the other values. While the source does not answer, the last observation SHALL be kept with its own time, so that the panel shows it as stale. The first successful refresh SHALL bring the panel back to normal without any manual step. Waiting for the source SHALL NOT delay other scheduled work. The server's log SHALL tell a timeout from an answer without usable data.

#### Scenario: Slow answer
- **WHEN** the source answers after 20 seconds
- **THEN** the record SHALL be updated

#### Scenario: One failed request
- **WHEN** the first request ends with HTTP 503 and the second one is answered
- **THEN** the record SHALL be updated in the same refresh

#### Scenario: Source is down
- **WHEN** the source does not answer for three hours
- **THEN** the panel SHALL show the last observation as stale since its own time
- **AND** SHALL show current values after the first refresh that succeeds, without a reload

#### Scenario: Timeout in the log
- **WHEN** a request times out
- **THEN** the log SHALL say so and SHALL NOT report missing station data
