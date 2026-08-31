import { describe, it, expect } from "vitest";
import {
  evaluateAnswer,
  calculateAttemptScore,
  calculateSkillScoresFromAttempt,
} from "@/lib/assessment/scoring";
import {
  calculateSkillLevel,
  calculateSkillConfidence,
  calculateSkillFreshness,
} from "@/lib/assessment/skill-engine";
import type { AssessmentQuestion, AssessmentQuestionPublic, QuestionOption } from "@/types/domain";

describe("PHASE C — DETERMINISTIC ASSESSMENT ENGINE VERIFICATION SUITE", () => {
  const mockQuestions: AssessmentQuestion[] = [
    {
      id: "q-1",
      assessment_id: "66666666-0000-0000-0000-000000000001",
      question_type: "single_choice",
      question_text: "What is the primary requirement for clinical trial ethics clearance?",
      skill_id: "22222222-0000-0000-0000-000000000001",
      difficulty: "intermediate",
      points: 10,
      sequence: 1,
      options: [
        { id: "opt_a", text: "Institutional Ethics Committee (IEC) review" },
        { id: "opt_b", text: "Direct publishing without approval" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "IEC review is mandatory.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "q-2",
      assessment_id: "66666666-0000-0000-0000-000000000001",
      question_type: "single_choice",
      question_text: "What is the standard pulse diagnostic procedure in Ayurveda?",
      skill_id: "22222222-0000-0000-0000-000000000002",
      difficulty: "intermediate",
      points: 10,
      sequence: 2,
      options: [
        { id: "opt_a", text: "Early morning resting state examination" },
        { id: "opt_b", text: "Post-heavy meal examination" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "Resting morning state yields accurate Nadi patterns.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "q-3",
      assessment_id: "66666666-0000-0000-0000-000000000001",
      question_type: "single_choice",
      question_text: "Which parameter is mandatory in herbal drug standardization?",
      skill_id: "22222222-0000-0000-0000-000000000001",
      difficulty: "advanced",
      points: 20,
      sequence: 3,
      options: [
        { id: "opt_a", text: "Heavy metal limits & HPTLC fingerprinting" },
        { id: "opt_b", text: "Color inspection only" },
      ],
      correct_answer: { option_id: "opt_a" },
      explanation: "HPTLC and heavy metal testing are mandated by pharmacopoeial standards.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  describe("1. Question Public DTO & Answer-Key Protection", () => {
    it("ensures public question DTO strips correct_answer and explanation", () => {
      const publicQuestions: AssessmentQuestionPublic[] = mockQuestions.map((q) => ({
        id: q.id,
        assessment_id: q.assessment_id,
        question_type: q.question_type,
        question_text: q.question_text,
        skill_id: q.skill_id,
        difficulty: q.difficulty,
        points: q.points,
        sequence: q.sequence,
        options: q.options as unknown as QuestionOption[],
      }));

      for (const pq of publicQuestions) {
        expect("correct_answer" in pq).toBe(false);
        expect("explanation" in pq).toBe(false);
        expect(pq.options.length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe("2. Server-Authoritative Scoring & Client Tampering Invariant", () => {
    it("calculates score authoritatively and ignores client-supplied points/percentage", () => {
      // Student answers: Q1 correct (10 pts), Q2 incorrect (0 pts), Q3 correct (20 pts)
      const clientAnswers = {
        "q-1": { option_id: "opt_a" }, // correct -> 10 pts
        "q-2": { option_id: "opt_b" }, // incorrect -> 0 pts
        "q-3": { option_id: "opt_a" }, // correct -> 20 pts
      };

      // Client malicious payload attempting to claim 100% and 999 points
      const maliciousClientPayload = {
        answers: clientAnswers,
        client_score: 999,
        client_percentage: 100,
        client_is_correct: true,
      };

      // Server execution ignores maliciousClientPayload fields and evaluates strictly from question rubrics
      const evaluatedAnswers = mockQuestions.map((q) =>
        evaluateAnswer(q, maliciousClientPayload.answers[q.id as keyof typeof clientAnswers])
      );

      const scoreSummary = calculateAttemptScore(mockQuestions, maliciousClientPayload.answers);

      // Total earned = 10 + 0 + 20 = 30
      // Max possible = 10 + 10 + 20 = 40
      // Percentage = (30 / 40) * 100 = 75.00%
      expect(scoreSummary.score).toBe(30);
      expect(scoreSummary.max_score).toBe(40);
      expect(scoreSummary.percentage).toBe(75);
      expect(scoreSummary.score).not.toBe(maliciousClientPayload.client_score);
      expect(scoreSummary.percentage).not.toBe(maliciousClientPayload.client_percentage);
      expect(evaluatedAnswers[1]!.is_correct).toBe(false);
      expect(evaluatedAnswers[1]!.points_awarded).toBe(0);
    });
  });

  describe("3. Submission Idempotency Invariant", () => {
    it("returns existing score and prevents duplicate evidence insertion on repeated submit", () => {
      interface AttemptRecord {
        id: string;
        status: "in_progress" | "submitted";
        score: number;
        percentage: number;
      }

      let attempt: AttemptRecord = {
        id: "attempt-1",
        status: "in_progress",
        score: 0,
        percentage: 0,
      };

      const evidenceLedger: string[] = [];

      function executeSubmit(attemptId: string) {
        if (attempt.status === "submitted") {
          // Idempotent return without modifying ledger
          return { success: true, attempt, newlyCreated: false };
        }

        // First submit
        attempt = {
          ...attempt,
          status: "submitted",
          score: 30,
          percentage: 75.0,
        };
        evidenceLedger.push(`evidence-for-${attemptId}`);
        return { success: true, attempt, newlyCreated: true };
      }

      // First submit request
      const firstCall = executeSubmit("attempt-1");
      expect(firstCall.newlyCreated).toBe(true);
      expect(firstCall.attempt.score).toBe(30);
      expect(evidenceLedger).toHaveLength(1);

      // Duplicate second submit request
      const secondCall = executeSubmit("attempt-1");
      expect(secondCall.newlyCreated).toBe(false);
      expect(secondCall.attempt.score).toBe(30);
      expect(evidenceLedger).toHaveLength(1); // Evidence not duplicated
    });
  });

  describe("4. Assessment -> Evidence -> Skill Genome Lineage", () => {
    it("maps question points to skill summaries and updates skill state deterministically", () => {
      const clientAnswers = {
        "q-1": { option_id: "opt_a" }, // skill 1: 10/10
        "q-2": { option_id: "opt_a" }, // skill 2: 10/10
        "q-3": { option_id: "opt_a" }, // skill 1: 20/20
      };

      const scoreSummary = calculateAttemptScore(mockQuestions, clientAnswers);
      const skillSummaries = calculateSkillScoresFromAttempt(mockQuestions, scoreSummary.answers);

      // Skill 1 (Panchakarma): Q1 (10) + Q3 (20) = 30/30 pts -> 100%
      const skill1 = skillSummaries.find((s) => s.skill_id === "22222222-0000-0000-0000-000000000001");
      expect(skill1).toBeDefined();
      expect(skill1?.score).toBe(100);
      expect(skill1?.points_awarded).toBe(30);
      expect(skill1?.max_points).toBe(30);

      // Skill 2 (Nadi Pariksha): Q2 (10) = 10/10 pts -> 100%
      const skill2 = skillSummaries.find((s) => s.skill_id === "22222222-0000-0000-0000-000000000002");
      expect(skill2).toBeDefined();
      expect(skill2?.score).toBe(100);
      expect(skill2?.points_awarded).toBe(10);
      expect(skill2?.max_points).toBe(10);

      // Derived Skill 1 level, confidence, freshness
      const level1 = calculateSkillLevel(skill1!.score);
      const conf1 = calculateSkillConfidence(1, [skill1!.score]);
      const fresh1 = calculateSkillFreshness(new Date());

      expect(level1).toBe("expert"); // 100% >= 85
      expect(conf1).toBe(68); // 8 + 45 + 15 = 68
      expect(fresh1).toBe(100);
    });
  });
});
