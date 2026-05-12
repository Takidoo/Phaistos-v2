import { z } from "zod";

export const createPlayerSchema = z.object({
  username: z
    .string()
    .min(3, "Le pseudo doit contenir au moins 3 caractères.")
    .max(50, "Le pseudo ne peut pas dépasser 50 caractères."),
});

export const unlockQuestSchema = z.object({
  standId: z.string().uuid("ID de stand invalide."),
});

export const currentStepParamsSchema = z.object({
  id: z.string().uuid("ID invalide."),
});

export const submitAnswerSchema = z.object({
  standId: z.string().uuid("ID de stand invalide."),
  answerIndex: z.number().int().min(0, "Index de réponse invalide."),
});

export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(3, "Le pseudo doit contenir au moins 3 caractères.")
    .max(50, "Le pseudo ne peut pas dépasser 50 caractères.")
    .regex(/^[a-zA-Z0-9_\- ]+$/, "Le pseudo contient des caractères non autorisés."),
});

export type CreatePlayerInput = z.infer<typeof createPlayerSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
