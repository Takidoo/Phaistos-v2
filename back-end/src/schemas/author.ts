import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Le nom d'utilisateur est requis."),
  password: z.string().min(1, "Le mot de passe est requis."),
});

export const createStandSchema = z.object({
  name: z.string().min(1, "Le nom est requis.").max(100),
  tease: z.string().max(500).optional(),
  description: z.string().max(2000).optional(),
});

export const addStepSchema = z.object({
  standId: z.string().uuid("ID de stand invalide."),
  question: z.string().min(1, "La question est requise.").max(1000),
  choices: z
    .array(z.string().min(1))
    .min(2, "Minimum 2 choix requis.")
    .max(6, "Maximum 6 choix autorisés."),
  answer: z.number().int().min(0, "Index de réponse invalide."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateStandInput = z.infer<typeof createStandSchema>;
export type AddStepInput = z.infer<typeof addStepSchema>;
