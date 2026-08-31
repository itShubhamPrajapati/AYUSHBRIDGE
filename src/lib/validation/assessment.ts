import { z } from "zod";

export const startAssessmentSchema = z.object({
  assessmentId: z.string().uuid("Invalid assessment UUID"),
});

export const saveAnswerSchema = z.object({
  attemptId: z.string().uuid("Invalid attempt UUID"),
  questionId: z.string().uuid("Invalid question UUID"),
  answerValue: z.object({
    option_id: z.string().optional(),
    option_ids: z.array(z.string()).optional(),
  }),
});

export const submitAssessmentSchema = z.object({
  attemptId: z.string().uuid("Invalid attempt UUID"),
  assessmentId: z.string().uuid("Invalid assessment UUID").optional(),
  answers: z
    .record(
      z.string(),
      z.object({
        option_id: z.string().optional(),
        option_ids: z.array(z.string()).optional(),
      })
    )
    .optional(),
});

export const careerRoleSelectSchema = z.object({
  roleId: z.string().uuid("Invalid career role UUID"),
});

export type StartAssessmentInput = z.infer<typeof startAssessmentSchema>;
export type SaveAnswerInput = z.infer<typeof saveAnswerSchema>;
export type SubmitAssessmentInput = z.infer<typeof submitAssessmentSchema>;
export type CareerRoleSelectInput = z.infer<typeof careerRoleSelectSchema>;
