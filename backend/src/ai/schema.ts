import { z } from "zod";

export const TriageZod = z.object({
  category: z.enum(["BILLING", "TECHNICAL", "FEATURE_REQUEST"]),
  sentiment_score: z.number().int().min(1).max(10),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH"]),
  draft: z.string().min(1),
});

export type TriageResult = z.infer<typeof TriageZod>;
