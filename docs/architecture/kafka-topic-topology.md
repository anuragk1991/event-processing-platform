# Kafka Topic and Partition Topology

## Scope

This is the initial local-development topology, not a measured production sizing recommendation. Topic names are versioned at the event-contract boundary only when an incompatible migration requires parallel consumption; ordinary additive schema evolution stays within the topic.

## Initial topics

| Topic | Key | Purpose | Retention intent |
|---|---|---|---|
| domain-events.v1 | aggregate_type:aggregate_id | Canonical ordered domain facts | Long enough for the documented replay window |
| domain-events.retry-1m.v1 | original partition key | Delayed retry after transient consumer failure | Short, bounded retry retention |
| domain-events.retry-10m.v1 | original partition key | Second delayed retry tier | Short, bounded retry retention |
| domain-events.dlq.v1 | original partition key | Poison/exhausted events requiring inspection | Retained until audited disposition |
| domain-events.replay.v1 | original partition key | Explicit operator-controlled replay traffic | Separate from live consumer group |

Retry topics are a deliberate initial design for delayed retries without blocking a partition on a sleeping consumer. A message carries original topic, partition, offset, event_id, attempt, first_failed_at, next_attempt_at and failure classification. The retry scheduler must preserve aggregate sequencing: later events for an aggregate cannot overtake an earlier failed event when strict order is required. If this cannot be guaranteed with the chosen retry implementation, pause/quarantine that aggregate rather than silently reorder it.

## Partitioning and ordering

- Partition by a stable aggregate key, not by event_id. This keeps events for one aggregate in one partition and gives Kafka per-partition ordering a useful domain meaning.
- Use a canonical, unambiguous encoding such as aggregate_type:aggregate_id; do not use tenant_id alone because it would concentrate a large tenant's unrelated aggregates.
- A single aggregate is processed serially by its owning partition consumer. Different aggregates may be processed concurrently.
- aggregate_version is the domain-level sequence check. Consumers reject duplicates through inbox uniqueness and detect version gaps; Kafka offset order alone does not prove that the producer emitted valid aggregate versions.
- Partition count is configured explicitly in local Compose and documented as a throughput/concurrency knob, not a promise of capacity. Increasing partitions can remap keys and complicate ordering during a live topology change. Do not change the count casually; use a migration plan and verify key ownership and consumer behaviour.
- Replication factor and min in-sync replicas must be environment-specific. A single-broker local Compose profile cannot demonstrate broker fault tolerance.

## Consumer contract

Consumer group identity is stable per logical projection/handler version. Scale-out is bounded by the number of partitions. Disable auto-commit; commit offsets only after the consumer PostgreSQL inbox and business/projection transaction commits. A crash after DB commit but before offset commit causes safe redelivery.

## Operational controls

Expose per-topic partition count, consumer lag, oldest unprocessed event age, retry depth, DLQ depth, publish latency and processing latency. Alert on age/lag and sustained DLQ growth rather than raw message count alone. Replay uses a distinct group and bounded rate so it cannot starve live traffic.

## Open implementation decisions

Exact partition counts, replication factor, retention bytes/days, producer acknowledgement settings, compression and maximum message size must be selected for the local Compose profile and later tuned using recorded load tests. No production capacity is claimed by this document.
