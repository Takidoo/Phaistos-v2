import {prisma} from '../../prisma/prisma';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import "dotenv/config";

const calculateRank = (completedQuests: number): string => {
    if (completedQuests >= 10) return "Grand Archiviste";
    if (completedQuests >= 7) return "Gardien des Runes";
    if (completedQuests >= 4) return "Déchiffreur";
    if (completedQuests >= 2) return "Apprenti Scribe";
    return "Novice";
}

interface HomeQuest {
    id: string;
    name: string;
    author: string;
    desc: string;
    isCompleted: boolean;
    currentStep: number;
}

export const createPlayer = async (req: Request, res: Response) => {
    try {
        const rawUsername = req.body?.username;
        const username = typeof rawUsername === "string" ? rawUsername.trim() : "";

        if (!username) {
            return res.status(400).json({error: "Le pseudo est requis"});
        }

        if (username.length < 3 || username.length > 50) {
            return res.status(400).json({error: "Le pseudo doit contenir entre 3 et 50 caractères"});
        }

        const player = await prisma.players.create({
            data: {
                username: username
            }
        })
        const key = process.env["JWT_SECRET"] || "default_key";
        const token = jwt.sign({id: player.id, username: username}, key);
        res.status(201).json({token: token});
    } catch(error: any) {
        if (error.code === "P2002") {
            return res.status(400).json({error: "Ce pseudo est déjà pris"});
        }
        console.log(error);
        res.status(500).json({error: "Erreur lors de la création du joueur"});
    }
}

export const getHomeQuests = async (req: Request, res: Response) => {
    const playerId = (req as any).player.id;

    try {
        const allStands = await prisma.stands.findMany({
            include: {
                players: {
                    where: { playerId: playerId }
                },
                owner: {
                    select: {username: true}
                }
                
            }
        });

        const knownQuests: HomeQuest[] = [];
        const lockedQuests: HomeQuest[] = [];

        for (const stand of allStands) {
            const progress = stand.players[0];

            const standInfo = {
                id: stand.id,
                name: stand.name,
                author: stand.owner.username,
                desc: stand.tease || "",
                isCompleted: progress?.isCompleted || false,
                currentStep: progress?.currentStep || 0
            };

            if (progress) {
                knownQuests.push(standInfo);
            } else {
                lockedQuests.push(standInfo);
            }
        }

        res.status(200).json({ knownQuests, lockedQuests });

    } catch (error) {
        res.status(500).json({ error: "Erreur de chargement des quêtes" });
    }
};

export const UnlockQuest = async (req: Request, res: Response) => {
    const {standId} = req.body;
    if (!standId) {
        return res.status(400).json({error: "Stand invalide"});
    }
    console.log((req as any).player.id)
    try {
        await prisma.playerProgress.create({
            data: {
                playerId: (req as any).player.id,
                standId: standId,
                currentStep: 0,
                isCompleted: false
            }
        })
        res.status(200).json({message: "Quête débloquée avec succès"});
    } catch (error) {
        return res.status(500).json({ error: "Impossible d'ajouter la quête" });
    }
}

export const getCurrentEnigma = async (req: Request, res: Response) => {
    const { id: standId } = req.params;
    const playerId = (req as any).player.id;

    try {
        const progress = await prisma.playerProgress.findUnique({
            where: { playerId_standId: { playerId: playerId, standId: standId as string } },
            include: {
                stand: {
                    include: {
                        steps: { orderBy: { order: 'asc' } }
                    }
                }
            }
        });

        if (!progress) {
            return res.status(404).json({ error: "Quête non commencée" });
        }

        const totalSteps = progress.stand.steps.length;
        
        if (progress.currentStep >= totalSteps) {
            return res.status(200).json({ finished: true });
        }

        const currentStepData = progress.stand.steps[progress.currentStep];

        return res.status(200).json({
            question: currentStepData.question,
            choices: currentStepData.choices,
            currentStep: progress.currentStep,
            totalSteps: totalSteps,
            finished: false
        });

    } catch (error) {
        res.status(500).json({ error: "Erreur lors de la récupération de l'énigme" });
    }
};

export const submitAnswer = async (req: Request, res: Response) => {
    const { standId, answerIndex } = req.body;
    const playerId = (req as any).player.id;

    try {
        const progress = await prisma.playerProgress.findUnique({
            where: {playerId_standId: {playerId: playerId, standId: standId}},
            include: {
                stand: {
                    include: {
                        steps: {orderBy: {order: 'asc'}}
                    }
                }
            }
        })

        if (!progress) {
            return res.status(404).json({ error: "Quête non débloquée. Scannez le QR Code d'abord !" });
        }

        if (progress.isCompleted) {
            return res.status(400).json({ error: "Vous avez déjà terminé ce stand !" });
        }

        const currentStepData = progress.stand.steps[progress.currentStep];

        if (!currentStepData) {
            return res.status(500).json({ error: "Erreur dans la configuration des étapes du stand." });
        }

        const isCorrect = answerIndex === currentStepData.answer;

        if (isCorrect) {
            const nextStep = progress.currentStep + 1;
            const totalSteps = progress.stand.steps.length;
            const finished = nextStep >= totalSteps;

            await prisma.playerProgress.update({
                where: { id: progress.id },
                data: {
                    currentStep: nextStep,
                    isCompleted: finished
                }
            });

            return res.status(200).json({
                correct: true,
                message: finished ? "Félicitations, stand terminé !" : "Bonne réponse ! Étape suivante.",
                finished,
                nextStep
            });
        } else {
            return res.status(200).json({
                correct: false,
                message: "Mauvaise réponse, réessaie !"
            });
        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Erreur lors de la validation." });
    }
};

export const getPlayerProfile = async (req: Request, res: Response) => {
    const playerId = (req as any).player.id;

    try {
        const [player, totalQuests, completedQuests] = await Promise.all([
            prisma.players.findUnique({
                where: { id: playerId },
                select: { id: true, username: true }
            }),
            prisma.stands.count(),
            prisma.playerProgress.count({
                where: { playerId, isCompleted: true }
            })
        ]);

        if (!player) {
            return res.status(404).json({ error: "Joueur introuvable" });
        }

        const totalPoints = completedQuests * 100;

        return res.status(200).json({
            username: player.username,
            totalPoints,
            completedQuests,
            totalQuests,
            rank: calculateRank(completedQuests)
        });
    } catch (error) {
        return res.status(500).json({ error: "Erreur lors de la récupération du profil" });
    }
}

export const updatePlayerProfile = async (req: Request, res: Response) => {
    const playerId = (req as any).player.id;
    const { username } = req.body;
    const normalizedUsername = typeof username === "string" ? username.trim() : "";

    if (!normalizedUsername) {
        return res.status(400).json({ error: "Le pseudo est requis" });
    }

    if (normalizedUsername.length < 3 || normalizedUsername.length > 50) {
        return res.status(400).json({ error: "Le pseudo doit contenir entre 3 et 50 caractères" });
    }

    if (!/^[a-zA-Z0-9_\- ]+$/.test(normalizedUsername)) {
        return res.status(400).json({ error: "Le pseudo contient des caractères non autorisés" });
    }

    try {
        const updatedPlayer = await prisma.players.update({
            where: { id: playerId },
            data: { username: normalizedUsername },
            select: { username: true }
        });

        return res.status(200).json({
            message: "Profil mis à jour avec succès",
            username: updatedPlayer.username
        });
    } catch (error: any) {
        if (error.code === "P2002") {
            return res.status(400).json({ error: "Ce pseudo est déjà utilisé" });
        }

        return res.status(500).json({ error: "Erreur lors de la mise à jour du profil" });
    }
}