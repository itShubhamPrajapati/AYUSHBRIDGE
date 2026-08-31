import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getAssessmentsAction,
  getAssessmentDetailAction,
  startAssessmentAction,
  submitAssessmentAction,
} from "@/lib/assessment/actions";
import { CANONICAL_ASSESSMENTS, CANONICAL_QUESTIONS } from "@/lib/assessment/canonical-data";

// Mock Supabase Server and Auth Authorization
vi.mock("@/lib/auth/authorization", () => ({
  requireRole: vi.fn().mockResolvedValue({
    id: "11111111-0000-0000-0000-000000000001",
    auth_user_id: "auth-student-1",
    full_name: "Ayush Student",
    role: "student",
    is_active: true,
  }),
}));

let mockDbError: string | null = null;

const createQueryBuilder = (tableName: string) => {
  let isSingle = false;
  let filterAssessmentId: string | null = null;

  const builder: Record<string, unknown> = {
    select: vi.fn(() => builder),
    eq: vi.fn((col: string, val: unknown) => {
      if ((col === "assessment_id" || col === "id") && typeof val === "string" && val.includes("-")) {
        filterAssessmentId = val;
      }
      return builder;
    }),
    order: vi.fn(() => builder),
    single: vi.fn(() => {
      isSingle = true;
      return builder;
    }),
    limit: vi.fn(() => builder),
    maybeSingle: vi.fn(() => {
      isSingle = true;
      return builder;
    }),
    insert: vi.fn(() => builder),
    upsert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    then: (resolve: (val: { data: unknown; error: unknown }) => void) => {
      if (mockDbError) {
        return resolve({ data: null, error: { message: mockDbError } });
      }

      if (tableName === "assessments") {
        if (isSingle) {
          const item =
            CANONICAL_ASSESSMENTS.find((a) => a.id === filterAssessmentId) || CANONICAL_ASSESSMENTS[0];
          return resolve({ data: item, error: null });
        }
        return resolve({ data: CANONICAL_ASSESSMENTS, error: null });
      }
      if (tableName === "student_assessment_questions" || tableName === "assessment_questions") {
        let qs = CANONICAL_QUESTIONS;
        if (filterAssessmentId) {
          qs = CANONICAL_QUESTIONS.filter((q) => q.assessment_id === filterAssessmentId);
        }
        return resolve({
          data: qs.map((q) => ({
            id: q.id,
            assessment_id: q.assessment_id,
            question_type: q.question_type,
            question_text: q.question_text,
            skill_id: q.skill_id,
            difficulty: q.difficulty,
            points: q.points,
            sequence: q.sequence,
            options: q.options,
            ...(tableName === "assessment_questions" ? { correct_answer: q.correct_answer } : {}),
            is_active: q.is_active,
            created_at: q.created_at,
            updated_at: q.updated_at,
          })),
          error: null,
        });
      }
      if (tableName === "assessment_attempts") {
        const attemptObj = {
          id: "88888888-0000-0000-0000-000000000001",
          assessment_id: "66666666-0000-0000-0000-000000000001",
          student_id: "11111111-0000-0000-0000-000000000001",
          status: "in_progress",
          started_at: new Date().toISOString(),
          assessments: CANONICAL_ASSESSMENTS[0],
        };
        if (isSingle) {
          return resolve({ data: attemptObj, error: null });
        }
        return resolve({ data: [attemptObj], error: null });
      }
      return resolve({ data: [], error: null });
    },
  };
  return builder;
};

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    from: vi.fn().mockImplementation((table: string) => createQueryBuilder(table)),
    rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "RPC not found" } }),
  }),
}));

describe("Assessment Catalog & Foundation Hardening", () => {
  beforeEach(() => {
    mockDbError = null;
  });

  it("Rule 1: makes database failures observable instead of swallowing into fake success", async () => {
    mockDbError = "permission denied for table assessments";
    const result = await getAssessmentsAction();

    expect(result.success).toBe(false);
    expect(result.error).toBe("permission denied for table assessments");
  });

  it("successfully retrieves active assessments from database when query succeeds", async () => {
    mockDbError = null;
    const result = await getAssessmentsAction();

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data!.length).toBe(CANONICAL_ASSESSMENTS.length);

    const first = result.data![0]!;
    expect(first.title).toBe("AYUSH Research Fundamentals");
    expect(first.question_count).toBe(8);
    expect(first.total_points).toBe(90);
    expect(first.duration_minutes).toBe(25);
  });

  it("successfully retrieves assessment details by ID", async () => {
    mockDbError = null;
    const assessmentId = "66666666-0000-0000-0000-000000000001";
    const result = await getAssessmentDetailAction(assessmentId);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBe(assessmentId);
    expect(result.data?.title).toBe("AYUSH Research Fundamentals");
    expect(result.data?.question_count).toBe(8);
    expect(result.data?.total_points).toBe(90);
  });

  it("starts an assessment attempt and provides public questions without exposing correct answers", async () => {
    mockDbError = null;
    const assessmentId = "66666666-0000-0000-0000-000000000001";
    const result = await startAssessmentAction(assessmentId);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.questions.length).toBe(8);

    // Verify correct_answer is never exposed in public question DTO
    result.data?.questions.forEach((q) => {
      expect("correct_answer" in q).toBe(false);
      expect(q.options.length).toBeGreaterThan(1);
    });
  });

  it("successfully evaluates and submits an assessment attempt deterministically", async () => {
    mockDbError = null;
    const attemptId = "88888888-0000-0000-0000-000000000001";
    const assessmentId = "66666666-0000-0000-0000-000000000001";
    const answers = {
      "77777777-0000-0000-0000-000000000001": { option_id: "opt_a" },
      "77777777-0000-0000-0000-000000000002": { option_ids: ["opt_a", "opt_b", "opt_c"] },
      "77777777-0000-0000-0000-000000000003": { option_id: "opt_a" },
    };

    const result = await submitAssessmentAction(attemptId, assessmentId, answers);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.attempt.status).toBe("submitted");
    expect(result.data?.attempt.score).toBeGreaterThan(0);
    expect(result.data?.attempt.percentage).toBeGreaterThan(0);
  });
});
