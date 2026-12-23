# Roadmap

## M0 — Architecture and contract

- [x] Repository bootstrap and stack decision
- [x] Event envelope and delivery semantics
- [x] Kafka partition/order and replay policy
- [ ] Threat model and local infrastructure topology

## M1 — Executable event ingestion

- Node.js 24 + strict TypeScript project with locked package manager metadata.
- Fastify ingestion API with runtime schema validation and stable errors.
- Synthetic event producer and versioned envelope.
- PostgreSQL outbox schema and atomic write path.
- Docker Compose Kafka and PostgreSQL.
- GitHub Actions: install from lockfile, typecheck, lint, unit and integration tests, dependency audit.

## M2 — Kafka publication and consumer

- Outbox publisher with leases, retry/backoff and broker acknowledgement.
- Partition key and topic configuration documented.
- Consumer group with durable PostgreSQL inbox and offset-after-commit rule.
- Duplicate delivery and crash-window integration tests.

## M3 — Failure and replay

- Retry policy, poison event handling and dead-letter topic.
- Late/out-of-order event strategy and aggregate version checks.
- Controlled replay tooling and audit trail.

## M4 — Operations and performance

- Consumer lag, publish latency, retry and DLQ metrics.
- OpenTelemetry traces and Grafana dashboards.
- Load/soak tests with documented hardware, configuration, event shape and run duration.
- Controlled broker/consumer failure and recovery experiments.

No benchmark or operational outcome is claimed until the experiment is run and its evidence is committed.
