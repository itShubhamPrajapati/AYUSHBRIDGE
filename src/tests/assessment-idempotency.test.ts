import { describe, it, expect } from "vitest";

describe("Assessment Submission Idempotency & Evidence Uniqueness", () => {
  interface MockAttemptState {
    id: string;
    student_id: string;
    assessment_id: string;
    status: "in_progress" | "submitted" | "expired";
    score: number;
    max_score: number;
    percentage: number;
    submitted_at: string | null;
  }

  interface MockEvidence {
    id: string;
    student_id: string;
    skill_id: string;
    evidence_type: string;
    source_reference: string;
    confidence_score: number;
  }

  it("handles double-submit requests idempotently without duplicate mutations", () => {
    let attempt: MockAttemptState = {
      id: "attempt-1",
      student_id: "student-1",
      assessment_id: "assess-1",
      status: "in_progress",
      score: 0,
      max_score: 0,
      percentage: 0,
      submitted_at: null,
    };

    const evidenceStore: MockEvidence[] = [];
    const snapshotStore: Array<{ attempt_id: string; score: number }> = [];

    // Simulated atomic submission handler
    function processSubmission(attemptId: string) {
      if (attempt.id !== attemptId) throw new Error("Attempt not found");

      if (attempt.status === "submitted") {
        return {
          success: true,
          attempt_id: attempt.id,
          status: attempt.status,
          score: attempt.score,
          percentage: attempt.percentage,
          idempotent: true,
        };
      }

      // First-time submission
      attempt = {
        ...attempt,
        status: "submitted",
        score: 85,
        max_score: 100,
        percentage: 85.0,
        submitted_at: new Date().toISOString(),
      };

      // Add evidence and snapshots
      evidenceStore.push({
        id: "ev-1",
        student_id: attempt.student_id,
        skill_id: "skill-1",
        evidence_type: "assessment",
        source_reference: attempt.id,
        confidence_score: 85,
      });

      snapshotStore.push({
        attempt_id: attempt.id,
        score: 85,
      });

      return {
        success: true,
        attempt_id: attempt.id,
        status: attempt.status,
        score: attempt.score,
        percentage: attempt.percentage,
        idempotent: false,
      };
    }

    // Request 1: Initial submission
    const res1 = processSubmission("attempt-1");
    expect(res1.success).toBe(true);
    expect(res1.idempotent).toBe(false);
    expect(res1.score).toBe(85);
    expect(evidenceStore).toHaveLength(1);
    expect(snapshotStore).toHaveLength(1);

    // Request 2: Duplicate submission of same attempt
    const res2 = processSubmission("attempt-1");
    expect(res2.success).toBe(true);
    expect(res2.idempotent).toBe(true);
    expect(res2.score).toBe(85);

    // Verifies NO duplicate evidence or snapshot records were created
    expect(evidenceStore).toHaveLength(1);
    expect(snapshotStore).toHaveLength(1);
  });

  it("enforces assessment evidence unique constraint key logic", () => {
    const evidenceSet = new Set<string>();

    function insertEvidence(studentId: string, skillId: string, sourceRef: string, evidenceType: string): boolean {
      if (evidenceType === "assessment") {
        const uniqueKey = `${studentId}::${skillId}::${sourceRef}`;
        if (evidenceSet.has(uniqueKey)) {
          return false; // Constraint violation
        }
        evidenceSet.add(uniqueKey);
        return true;
      }
      return true;
    }

    // Insert initial evidence
    const firstInsert = insertEvidence("student-1", "skill-1", "attempt-1", "assessment");
    expect(firstInsert).toBe(true);

    // Retry insert of same attempt evidence -> rejected / skipped
    const duplicateInsert = insertEvidence("student-1", "skill-1", "attempt-1", "assessment");
    expect(duplicateInsert).toBe(false);

    // Different assessment attempt for same student and skill -> accepted
    const secondAttemptInsert = insertEvidence("student-1", "skill-1", "attempt-2", "assessment");
    expect(secondAttemptInsert).toBe(true);
  });
});
