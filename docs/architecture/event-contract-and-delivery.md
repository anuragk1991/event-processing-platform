# Event Contract and Delivery Semantics

## Envelope

Required envelope fields: event_id (UUID), event_type, schema_version, occurred_at (UTC timestamp), producer, aggregate_type, aggregate_id, aggregate_version, correlation_id and payload. tenant_id is required for tenant-scoped events. Validate size limits, timestamp format, identifiers and payload schema before accepting or processing an event.

## Ordering

Kafka guarantees ordering only within a partition. Partition by the aggregate whose sequence must be preserved. Aggregate version is monotonically increasing within that aggregate. Consumers detect duplicates and gaps; a gap is delayed/retried or quarantined rather than silently applied out of order. No global ordering guarantee is provided.

## Delivery contract

- Producer publication is at-least-once through a PostgreSQL transactional outbox.
- Consumer processing is at-least-once with durable inbox deduplication.
- Offset acknowledgement occurs only after the database transaction commits.
- A crash between database commit and offset commit can replay a message; the inbox uniqueness constraint makes this safe.
- External side effects use provider idempotency keys where available and are not executed inside the consumer database transaction.
- Retry attempts are bounded, delayed and observable. Poison messages go to a dead-letter topic and require explicit inspection/replay.

## Schema evolution

Consumers must tolerate additive optional fields. Removing or changing field meaning is a breaking change. Compatibility checks run in CI for schema artefacts. Event schema versions are distinct from application release versions.

## Replay safety

Replay runs with a controlled consumer identity and bounded rate. Rebuildable projections may be reset and replayed. Non-idempotent external side effects must be suppressed or routed through a replay-safe adapter. Every replay records operator intent, source offsets/time range and outcome.
