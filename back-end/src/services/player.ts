import { prisma } from "../lib/prisma";
import { signPlayer } from "../lib/jwt";
import { AppError } from "../middlewares/errorHandler";

function calculateRank(completedQuests: number): string {
  if (completedQuests >= 10) return "Grand Archiviste";
  if (completedQuests >= 7) return "Gardien des Runes";
  if (completedQuests >= 4) return "Déchiffreur";
  if (completedQuests >= 2) return "Apprenti Scribe";
  return "Novice";
}

export async function createPlayer(username: string) {
  const player = await prisma.players.create({ data: { username } });
  const token = signPlayer({ id: player.id, username: player.username });
  return { token };
}

export async function getQuests(playerId: string) {
  const allStands = await prisma.stands.findMany({
    include: {
      players: { where: { playerId } },
      owner: { select: { username: true } },
    },
  });

  const knownQuests = [];
  const lockedQuests = [];

  for (const stand of allStands) {
    const progress = stand.players[0];
    const base = {
      id: stand.id,
      name: stand.name,
      author: stand.owner.username,
      desc: stand.tease ?? "",
      isCompleted: progress?.isCompleted ?? false,
      currentStep: progress?.currentStep ?? 0,
    };
    if (progress) {
      knownQuests.push(base);
    } else {
      lockedQuests.push(base);
    }
  }

  return { knownQuests, lockedQuests };
}

export async function unlockQuest(playerId: string, standId: string) {
  const stand = await prisma.stands.findUnique({ where: { id: standId } });
  if (!stand) throw new AppError(404, "Stand introuvable.");

  await prisma.playerProgress.create({
    data: { playerId, standId, currentStep: 0, isCompleted: false },
  });
}

export async function getCurrentStep(playerId: string, standId: string) {
  const progress = await prisma.playerProgress.findUnique({
    where: { playerId_standId: { playerId, standId } },
    include: { stand: { include: { steps: { orderBy: { order: "asc" } } } } },
  });

  if (!progress) throw new AppError(404, "Quête non commencée.");

  const { steps } = progress.stand;
  if (progress.currentStep >= steps.length) return { finished: true };

  const current = steps[progress.currentStep];
  return {
    finished: false,
    question: current.question,
    choices: current.choices,
    currentStep: progress.currentStep,
    totalSteps: steps.length,
  };
}

export async function submitAnswer(playerId: string, standId: string, answerIndex: number) {
  const progress = await prisma.playerProgress.findUnique({
    where: { playerId_standId: { playerId, standId } },
    include: { stand: { include: { steps: { orderBy: { order: "asc" } } } } },
  });

  if (!progress) {
    throw new AppError(404, "Quête non débloquée. Scannez le QR Code d'abord !");
  }
  if (progress.isCompleted) {
    throw new AppError(400, "Vous avez déjà terminé ce stand !");
  }

  const currentStep = progress.stand.steps[progress.currentStep];
  if (!currentStep) throw new AppError(500, "Erreur dans la configuration des étapes.");

  if (answerIndex !== currentStep.answer) {
    return { correct: false, message: "Mauvaise réponse, réessaie !" };
  }

  const nextStep = progress.currentStep + 1;
  const finished = nextStep >= progress.stand.steps.length;

  await prisma.playerProgress.update({
    where: { id: progress.id },
    data: { currentStep: nextStep, isCompleted: finished },
  });

  return {
    correct: true,
    finished,
    nextStep,
    message: finished ? "Félicitations, stand terminé !" : "Bonne réponse ! Étape suivante.",
  };
}

export async function getProfile(playerId: string) {
  const [player, totalQuests, completedQuests] = await Promise.all([
    prisma.players.findUnique({ where: { id: playerId }, select: { username: true } }),
    prisma.stands.count(),
    prisma.playerProgress.count({ where: { playerId, isCompleted: true } }),
  ]);

  if (!player) throw new AppError(404, "Joueur introuvable.");

  return {
    username: player.username,
    totalPoints: completedQuests * 100,
    completedQuests,
    totalQuests,
    rank: calculateRank(completedQuests),
  };
}

export async function updateProfile(playerId: string, username: string) {
  return prisma.players.update({
    where: { id: playerId },
    data: { username },
    select: { username: true },
  });
}
