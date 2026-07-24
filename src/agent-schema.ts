import { z } from "zod";

export const plannedBriefsSchema = z.array(z.object({
  slug: z.string().optional(),
  name: z.string().min(1),
  direction: z.string().min(1),
  visualMotif: z.string().min(1),
  interactionIdea: z.string().min(1),
}));

const score = z.number().min(0).max(100);

export const evaluationResponseSchema = z.object({
  overall: score,
  dimensions: z.object({
    visualImpact: score,
    readability: score,
    informationDesign: score,
    responsiveness: score,
    originality: score,
    professionalism: score,
  }),
  strengths: z.array(z.string()).max(3),
  weaknesses: z.array(z.string()).max(3),
  verdict: z.string().min(1),
  recommendation: z.enum(["publish", "revise", "reject"]),
});
