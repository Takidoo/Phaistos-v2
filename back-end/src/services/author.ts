import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { signUser } from "../lib/jwt";
import { AppError } from "../middlewares/errorHandler";
import type { LoginInput, CreateStandInput, AddStepInput } from "../schemas/author";

export async function login(input: LoginInput): Promise<string> {
  const user = await prisma.users.findUnique({ where: { username: input.username } });
  if (!user) throw new AppError(401, "Identifiants invalides.");

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) throw new AppError(401, "Identifiants invalides.");

  return signUser({ id: user.id, username: user.username });
}

export async function createStand(userId: number, input: CreateStandInput) {
  return prisma.stands.create({
    data: { ownerId: userId, ...input },
  });
}

export async function addStep(userId: number, input: AddStepInput) {
  const stand = await prisma.stands.findUnique({ where: { id: input.standId } });
  if (!stand) throw new AppError(404, "Stand introuvable.");
  if (stand.ownerId !== userId) {
    throw new AppError(403, "Vous n'avez pas l'autorisation de modifier ce stand.");
  }

  const stepCount = await prisma.steps.count({ where: { standId: input.standId } });

  return prisma.steps.create({
    data: {
      standId: input.standId,
      question: input.question,
      choices: input.choices,
      answer: input.answer,
      order: stepCount + 1,
    },
  });
}
