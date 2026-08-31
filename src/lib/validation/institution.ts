import { z } from "zod";

export const InstitutionAnalyticsFiltersSchema = z.object({
  department_id: z.string().uuid("Invalid department ID").optional().nullable().or(z.literal("all")),
  academic_program: z.string().max(100).optional().nullable().or(z.literal("all")),
  time_period: z.enum(["30d", "90d", "1y", "all"]).optional().default("all"),
});

export type InstitutionAnalyticsFiltersInput = z.infer<typeof InstitutionAnalyticsFiltersSchema>;
