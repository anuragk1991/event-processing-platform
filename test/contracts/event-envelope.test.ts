import test from "node:test";
import assert from "node:assert/strict";
import { validateEventEnvelope } from "../../src/contracts/event-envelope.ts";

const validEnvelope = {
  event_id: "018f2c2e-7b8a-7abc-8def-1234567890ab",
  event_type: "orders.created",
  schema_version: 1,
  occurred_at: "2026-12-28T10:00:00.000Z",
  tenant_id: "018f2c2e-7b8a-7abc-8def-1234567890ac",
  aggregate: { type: "order", id: "order-1001", version: 1 },
  payload: { total_minor: 12500, currency: "INR" },
};

test("accepts a valid versioned event envelope", () => {
  const result = validateEventEnvelope(validEnvelope);
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.event_type, "orders.created");
});

test("rejects non-object input", () => {
  assert.deepEqual(validateEventEnvelope(null), {
    success: false,
    errors: ["envelope must be an object"],
  });
});

test("reports multiple invalid envelope fields together", () => {
  const result = validateEventEnvelope({
    ...validEnvelope,
    event_id: "not-a-uuid",
    event_type: "Orders Created",
    schema_version: 0,
    tenant_id: "",
  });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.equal(result.errors.length, 4);
    assert.ok(result.errors.includes("event_id must be a UUID"));
    assert.ok(result.errors.includes("schema_version must be a positive safe integer"));
  }
});

test("rejects timestamps without an explicit UTC designator", () => {
  const result = validateEventEnvelope({
    ...validEnvelope,
    occurred_at: "2026-12-28T10:00:00+05:30",
  });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(result.errors.includes("occurred_at must be a valid UTC ISO-8601 timestamp"));
  }
});

test("rejects malformed aggregate metadata", () => {
  const result = validateEventEnvelope({
    ...validEnvelope,
    aggregate: { type: "", id: "order-1001", version: Number.MAX_SAFE_INTEGER + 1 },
  });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(result.errors.includes("aggregate.type must be non-empty"));
    assert.ok(result.errors.includes("aggregate.version must be a positive safe integer"));
  }
});

test("requires payload to be a JSON object rather than an array", () => {
  const result = validateEventEnvelope({ ...validEnvelope, payload: [] });
  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.errors.includes("payload must be an object"));
});

test("rejects impossible calendar dates instead of accepting Date.parse normalization", () => {
  const result = validateEventEnvelope({
    ...validEnvelope,
    occurred_at: "2026-02-30T10:00:00.000Z",
  });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(result.errors.includes("occurred_at must be a valid UTC ISO-8601 timestamp"));
  }
});

test("accepts leap days and preserves supported nanosecond timestamp precision", () => {
  const result = validateEventEnvelope({
    ...validEnvelope,
    occurred_at: "2024-02-29T23:59:59.123456789Z",
  });
  assert.equal(result.success, true);
});

test("rejects February 29 in a non-leap year and out-of-range clock times", () => {
  for (const occurred_at of [
    "2025-02-29T12:00:00Z",
    "2026-12-28T24:00:00Z",
    "2026-12-28T10:60:00Z",
  ]) {
    const result = validateEventEnvelope({ ...validEnvelope, occurred_at });
    assert.equal(result.success, false, occurred_at);
    if (!result.success) {
      assert.ok(result.errors.includes("occurred_at must be a valid UTC ISO-8601 timestamp"));
    }
  }
});
