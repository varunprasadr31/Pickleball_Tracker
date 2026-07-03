import { z } from "zod";

export const gameFormSchema = z.object({
  playedOn: z.string().min(1, "Choose a game date."),
  partnerName: z.string().trim(),
  opponentOne: z.string().trim().min(1, "Add opponent 1."),
  opponentTwo: z.string().trim(),
  scoreFor: z.coerce.number().int().min(0).max(99),
  scoreAgainst: z.coerce.number().int().min(0).max(99),
  missedBadServes: z.coerce.number().int().min(0).max(25),
  netReturnErrors: z.coerce.number().int().min(0).max(50),
  notes: z.string().max(500),
});
