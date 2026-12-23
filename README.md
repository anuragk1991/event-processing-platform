# Event Processing Platform

An independently developed portfolio project demonstrating reliable event-driven systems, streaming, consumer correctness and production operations.

## Technology baseline

- Node.js 24 LTS and TypeScript (strict mode)
- Fastify for the ingestion/API edge
- Apache Kafka for durable event streaming
- PostgreSQL for the transactional outbox, consumer inbox/deduplication and operational metadata
- Docker Compose for local Kafka and PostgreSQL
- Vitest for unit/integration tests, with Testcontainers or an equivalent reproducible broker test strategy
- GitHub Actions for CI and dependency/security checks
- OpenTelemetry, Prometheus and Grafana as observability is implemented

## Engineering scope

Synthetic event producer and ingestion API; versioned event envelopes; partitioning and ordering; idempotent consumers; transactional outbox; retries and dead-letter handling; replay; late/out-of-order events; backpressure; lag management; failure recovery and reproducible load/soak experiments.

## Design principles

At-least-once delivery with idempotent processing; explicit per-key ordering rather than global ordering; bounded retries; schema compatibility; durable replay; observable lag and poison messages. Kafka is a deliberate core dependency for this project, not a placeholder for a future broker.

## Status

Repository bootstrap. No application scaffold, running broker, benchmark or deployment is claimed yet. All data and scenarios will be synthetic.
