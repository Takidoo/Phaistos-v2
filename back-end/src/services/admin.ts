import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { AppError } from "../middlewares/errorHandler";
import type {
  CreateAuthorInput,
  UpdateAuthorInput,
  CreateStandInput,
  UpdateStandInput,
  CreateStepInput,
} from "../schemas/admin";

export async function getAllAuthors() {
  return prisma.users.findMany({
    where: { role: "Author" },
    select: {
      id: true,
      username: true,
      stands: { select: { id: true, name: true } },
    },
  });
}

export async function createAuthor(input: CreateAuthorInput) {
  const hashedPassword = await bcrypt.hash(input.password, 10);
  return prisma.users.create({
    data: { username: input.username, password: hashedPassword, role: "Author" },
    select: { id: true, username: true, role: true },
  });
}

export async function updateAuthor(input: UpdateAuthorInput) {
  return prisma.users.update({
    where: { id: input.userId },
    data: { username: input.username },
    select: { id: true, username: true },
  });
}

export async function deleteAuthor(authorId: number) {
  return prisma.users.delete({ where: { id: authorId } });
}

export async function getAllStands() {
  return prisma.stands.findMany({
    include: { owner: { select: { id: true, username: true } } },
  });
}

export async function getStandDetails(standId: string) {
  const stand = await prisma.stands.findUnique({
    where: { id: standId },
    include: {
      owner: { select: { id: true, username: true } },
      steps: { orderBy: { order: "asc" } },
    },
  });
  if (!stand) throw new AppError(404, "Stand introuvable.");
  return stand;
}

export async function createStand(input: CreateStandInput) {
  return prisma.stands.create({
    data: {
      name: input.name,
      tease: input.tease,
      description: input.description,
      ownerId: input.ownerId,
    },
    include: { owner: { select: { id: true, username: true } } },
  });
}

export async function updateStand(input: UpdateStandInput) {
  return prisma.stands.update({
    where: { id: input.standId },
    data: { name: input.name, tease: input.tease, description: input.description },
  });
}

export async function deleteStand(standId: string) {
  return prisma.stands.delete({ where: { id: standId } });
}

export async function createStep(input: CreateStepInput) {
  return prisma.steps.create({
    data: {
      standId: input.standId,
      question: input.question,
      choices: input.choices,
      answer: input.answer,
      order: input.order,
    },
  });
}

export async function deleteStep(stepId: string) {
  return prisma.steps.delete({ where: { id: stepId } });
}
