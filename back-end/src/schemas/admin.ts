import { z } from "zod";

export const createAuthorSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
});

export const updateAuthorSchema = z.object({
  userId: z.number().int().positive(),
  username: z.string().min(3).max(50),
});

export const deleteAuthorSchema = z.object({
  authorId: z.number().int().positive(),
});

export const createStandSchema = z.object({
  ownerId: z.number().int().positive(),
  name: z.string().min(1, "Le nom est requis.").max(100),
  tease: z.string().max(500).optional(),
  description: z.string().max(2000).optional(),
});

export const updateStandSchema = z.object({
  standId: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  tease: z.string().max(500).optional(),
  description: z.string().max(2000).optional(),
});

export const deleteStandSchema = z.object({
  standId: z.string().uuid(),
});

export const standParamsSchema = z.object({
  standId: z.string().uuid("ID de stand invalide."),
});

export const createStepSchema = z.object({
  standId: z.string().uuid(),
  question: z.string().min(1).max(1000),
  choices: z.array(z.string().min(1)).min(2).max(6),
  answer: z.number().int().min(0),
  order: z.number().int().positive(),
});

export const deleteStepSchema = z.object({
  stepId: z.string().uuid(),
});

export type CreateAuthorInput = z.infer<typeof createAuthorSchema>;
export type UpdateAuthorInput = z.infer<typeof updateAuthorSchema>;
export type CreateStandInput = z.infer<typeof createStandSchema>;
export type UpdateStandInput = z.infer<typeof updateStandSchema>;
export type CreateStepInput = z.infer<typeof createStepSchema>;
