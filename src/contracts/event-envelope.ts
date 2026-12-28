export type EventEnvelope = {
  event_id: string;
  event_type: string;
  schema_version: number;
  occurred_at: string;
  tenant_id: string;
  aggregate: {
    type: string;
    id: string;
    version: number;
  };
  payload: Record<string, unknown>;
};

export type ValidationResult =
  | { success: true; data: EventEnvelope }
  | { success: false; errors: string[] };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EVENT_TYPE_PATTERN = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9_]*)+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidUtcTimestamp(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,9})?Z$/.test(value)
  ) {
    return false;
  }

  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return false;

  // Date.parse normalizes some impossible calendar dates (for example, February 30).
  // Compare the calendar/time portion after parsing to reject those normalized values.
  return new Date(parsed).toISOString().slice(0, 19) === value.slice(0, 19);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validate the transport-level event contract. Domain-specific payload
 * validation belongs to the handler registered for event_type/schema_version.
 */
export function validateEventEnvelope(input: unknown): ValidationResult {
  if (!isRecord(input)) {
    return { success: false, errors: ["envelope must be an object"] };
  }

  const errors: string[] = [];

  if (typeof input.event_id !== "string" || !UUID_PATTERN.test(input.event_id)) {
    errors.push("event_id must be a UUID");
  }
  if (typeof input.event_type !== "string" || !EVENT_TYPE_PATTERN.test(input.event_type)) {
    errors.push("event_type must use dot-separated lowercase segments");
  }
  if (!Number.isSafeInteger(input.schema_version) || (input.schema_version as number) < 1) {
    errors.push("schema_version must be a positive safe integer");
  }
  if (
    typeof input.occurred_at !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(input.occurred_at) ||
    !Number.isFinite(Date.parse(input.occurred_at))
  ) {
    errors.push("occurred_at must be a valid UTC ISO-8601 timestamp");
  }
  if (typeof input.tenant_id !== "string" || !UUID_PATTERN.test(input.tenant_id)) {
    errors.push("tenant_id must be a UUID");
  }

  const aggregate = input.aggregate;
  if (!isRecord(aggregate)) {
    errors.push("aggregate must be an object");
  } else {
    if (!isNonEmptyString(aggregate.type)) errors.push("aggregate.type must be non-empty");
    if (!isNonEmptyString(aggregate.id)) errors.push("aggregate.id must be non-empty");
    if (!Number.isSafeInteger(aggregate.version) || (aggregate.version as number) < 1) {
      errors.push("aggregate.version must be a positive safe integer");
    }
  }

  if (!isRecord(input.payload)) {
    errors.push("payload must be an object");
  }

  if (errors.length > 0) return { success: false, errors };

  return {
    success: true,
    data: input as unknown as EventEnvelope,
  };
}
