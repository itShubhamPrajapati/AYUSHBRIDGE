import { createHash } from "crypto";

/**
 * Deterministic Payload Hashing & Sync Change Detection
 */

export function computePayloadHash(payload: unknown): string {
  const serialized = typeof payload === "string" ? payload : JSON.stringify(payload);
  return createHash("sha256").update(serialized).digest("hex");
}

export type SyncRecordDecision = "CREATE" | "UPDATE" | "UNCHANGED" | "REJECTED";

export function evaluateSyncRecordChange(params: {
  existingRecord: { payload_hash: string } | null;
  newPayload: unknown;
}): { decision: SyncRecordDecision; newHash: string } {
  const newHash = computePayloadHash(params.newPayload);

  if (!params.existingRecord) {
    return { decision: "CREATE", newHash };
  }

  if (params.existingRecord.payload_hash === newHash) {
    return { decision: "UNCHANGED", newHash };
  }

  return { decision: "UPDATE", newHash };
}
