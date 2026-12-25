# Roadmap

## M0 — Architecture and contract
- [x] Repository bootstrap and stack decision
- [x] Event envelope and delivery semantics
- [x] Kafka partition/order and replay policy
- [x] Local Kafka KRaft and PostgreSQL Compose topology with health checks
- [ ] Threat model and security checks

## M1 — Executable event ingestion
- [ ] Node.js 24 + strict TypeScript project with locked package metadata
- [ ] Fastify ingestion API with runtime schema validation and stable errors
- [ ] Synthetic event producer and versioned envelope
- [ ] PostgreSQL outbox schema and atomic write path
- [ ] GitHub Actions: locked install, typecheck, lint, unit/integration tests and dependency audit

## M2 — Kafka publication and consumer
- Outbox publisher with leases, retry/backoff and broker acknowledgement
- Consumer group with durable PostgreSQL inbox and offset-after-commit rule
- Duplicate delivery and crash-window integration tests

## M3 — Failure and replay
- Retry policy, poison event handling and dead-letter topic
- Late/out-of-order event strategy and aggregate version checks
- Controlled replay tooling and audit trail

## M4 — Operations and performance
- OpenTelemetry, Prometheus and Grafana
- Load/soak tests with reproducible conditions
- Controlled broker/consumer failure and recovery experiments

No benchmark or operational outcome is claimed until evidence is committed.
