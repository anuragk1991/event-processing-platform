# ADR 0001: TypeScript and Kafka Event Platform

- Status: Accepted
- Date: 2026-12-23

## Context

This repository exists to demonstrate distributed event-processing engineering: ingestion, partitioning, ordering, durable publication, idempotent consumers, replay, backpressure and recovery. A broker is central to the problem rather than an optional future optimisation.

## Decision

- Runtime: Node.js 24 LTS.
- Language: TypeScript with strict compiler options, explicit runtime validation and generated API/event types where useful.
- HTTP edge: Fastify, with JSON Schema-based request validation and a stable error contract.
- Streaming: Apache Kafka, locally provisioned through Docker Compose.
- Persistence: PostgreSQL for business-side transactional outbox, consumer inbox/deduplication and operational metadata.
- Tests: Vitest for unit tests; integration tests against real PostgreSQL and Kafka containers for broker/database semantics.
- CI: GitHub Actions with locked dependency installation, type checking, linting, tests and dependency/security audit.
- Observability: OpenTelemetry instrumentation, Prometheus metrics and Grafana dashboards, introduced alongside working vertical slices.

## Event contract

Every event envelope includes event_id, event_type, schema_version, occurred_at, producer, aggregate_type, aggregate_id, aggregate_version, tenant_id where applicable, correlation_id and payload. Validate at ingress and consumer boundaries. Schema evolution must be backward compatible for the supported consumer window; incompatible changes require a new event type or an explicit versioned migration plan.

## Kafka decisions

- Choose partition keys by the aggregate whose order must be preserved (for example, order_id or device_id). Ordering is per partition, not global.
- Document partition count and key distribution assumptions. Partition-count changes can alter key-to-partition mapping and require an ordering migration plan.
- Consumers commit offsets only after durable processing succeeds. Use explicit retry topics or bounded retry handling; poison events move to a dead-letter topic with original envelope, failure classification and trace context.
- Consumers are at-least-once and idempotent. Store a durable inbox key unique on (consumer_name, event_id) in the same PostgreSQL transaction as local side effects.
- Replay uses a separate consumer identity or controlled offset strategy, with rate limits and safeguards against repeating external side effects.

## Outbox

Business state and outbox rows are committed in one PostgreSQL transaction. A publisher claims rows with short leases, publishes outside the claim transaction, and marks success only after broker acknowledgement. A crash after broker acknowledgement may cause duplicate publication; downstream deduplication is mandatory. Never claim exactly-once end-to-end delivery.

## Alternatives

- PHP/Laravel: excellent for business applications and chosen for the separate logistics and booking projects. TypeScript is retained here to demonstrate a distinct async/event-streaming stack.
- Redis Streams: not selected; Kafka's partitioned log, consumer groups, retention and replay semantics are the core learning objectives.
- RabbitMQ: capable task/message broker, but Kafka better fits the intended retained event log and replay exercises.

## Revisit when

Node.js 24 exits supported LTS/security maintenance, Kafka operational complexity is not justified by measured workload, or the event contract/retention requirements materially change.
