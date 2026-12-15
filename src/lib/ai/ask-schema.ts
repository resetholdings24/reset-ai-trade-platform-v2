import { z } from "zod";

export const AGENT_IDS = ["guidance", "consulting", "training", "marketplace"] as const;

// Generous length limits: the handler truncates what it sends to the model.
// These only reject clearly abusive or malformed requests.
export const askSchema = z.object({
  query: z.string().trim().min(1).max(10000),
  agent: z.enum(AGENT_IDS),
  history: z
    .array(z.object({ role: z.string().max(20), content: z.string().max(20000) }))
    .max(50),
});

export type AskInput = z.infer<typeof askSchema>;