# ADR 0002: Kafka Topic and Partition-Key Topology

- Status: Proposed
- Date: 2026-12-30

## Context

The platform needs durable event retention, consumer-group isolation and predictable per-aggregate ordering. Topic and key choices must be explicit before producers and consumers are implemented. Kafka provides ordering within a partition, not across a topic or consumer group.

## Decision

Use domain-oriented topics with an explicit event contract and bounded ownership:

| Topic | Key | Ordering boundary | Initial consumers |
|---|---|---|---|
| `booking.events.v1` | `aggregate_id` (booking ID) | Events for one booking | Booking projection, audit |
| `inventory.events.v1` | `aggregate_id` (event-seat inventory ID) | Transitions for one event seat | Availability projection |
| `payment.events.v1` | `aggregate_id` (payment intent ID) | State changes for one simulated payment | Booking workflow |

All keys are stable UTF-8 identifiers. Producers must not key by tenant alone or use random event IDs when aggregate ordering is required. Events for unrelated aggregates may be processed concurrently.

Start with three partitions per topic in local development. This is a development default, not a capacity claim. Production partition counts must be selected from measured throughput, consumer parallelism and key-distribution tests.

## Operational rules

- Consumers validate `aggregate_version` and detect duplicate or missing versions.
- A partition-count increase is an ordering-sensitive topology change: document the migration and drain or version the affected stream before changing it.
- Consumer groups have distinct names per logical projection; replay uses a separate group and explicit side-effect suppression.
- Retry and dead-letter topics preserve the original key, event ID, schema version and failure metadata.
- Topic retention is documented per domain; retention must exceed the supported replay window.
- Topic creation and configuration are infrastructure-as-code in Docker Compose/local scripts, not hidden application startup side effects.

## Consequences

Per-aggregate ordering is preserved while different aggregates can progress in parallel. Hot aggregates can still become hot keys; monitor partition skew and consumer lag before increasing partitions or changing key strategy.

## Validation required

Before treating this ADR as implemented, add topic configuration, producer/consumer integration tests, key-stability tests and a replay experiment against a running local Kafka broker.
