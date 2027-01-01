import test from "node:test";
import assert from "node:assert/strict";
import { aggregatePartitionKey } from "../../src/messaging/aggregate-partition-key.ts";

test("uses a stable type-and-id key for the same aggregate", () => {
  const first = { aggregate: { type: "booking", id: "booking-42", version: 1 } };
  const later = { aggregate: { type: "booking", id: "booking-42", version: 9 } };

  assert.equal(aggregatePartitionKey(first), "booking:booking-42");
  assert.equal(aggregatePartitionKey(later), "booking:booking-42");
});

test("separates identical identifiers belonging to different aggregate types", () => {
  assert.notEqual(
    aggregatePartitionKey({ aggregate: { type: "booking", id: "42", version: 1 } }),
    aggregatePartitionKey({ aggregate: { type: "inventory", id: "42", version: 1 } }),
  );
});

test("rejects blank aggregate identity components", () => {
  assert.throws(
    () => aggregatePartitionKey({ aggregate: { type: " ", id: "42", version: 1 } }),
    /aggregate type and id must be non-empty/,
  );
});
