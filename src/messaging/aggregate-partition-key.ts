import type { EventEnvelope } from "../contracts/event-envelope.ts";

/**
 * Use the aggregate identity as the Kafka message key.
 * Kafka preserves append order for records with the same key within a topic
 * partition; this does not impose ordering across different aggregates.
 */
export function aggregatePartitionKey(event: Pick<EventEnvelope, "aggregate">): string {
  const type = event.aggregate.type.trim();
  const id = event.aggregate.id.trim();

  if (type.length === 0 || id.length === 0) {
    throw new Error("aggregate type and id must be non-empty");
  }

  return `${type}:${id}`;
}
