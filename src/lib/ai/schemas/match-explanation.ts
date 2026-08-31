import { z } from "zod";

export const aiMatchExplanationResultSchema = z.object({
  summary: z.string().min(1, "Summary is required"),
  strengths: z.array(z.string()).default([]),
  gaps: z.array(z.string()).default([]),
  recommended_next_action: z.string().min(1, "Recommended action is required"),
});

export type AIMatchExplanationResult = z.infer<typeof aiMatchExplanationResultSchema>;
