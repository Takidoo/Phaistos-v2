import {prisma} from '../../prisma/prisma';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import "dotenv/config";

export const createPlayer = async (req: Request, res: Response) => {
    try {
        const {username} = req.body;
        const player = await prisma.players.create({
            data: {
                username: username
            }
        })
        const key = process.env["JWT_SECRET"] || "default_key";
        const token = jwt.sign({id: player.id, username: username}, key);
        res.status(201).json({token: token});
    } catch(error) {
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

        const knownQuests = [];
        const lockedQuests = [];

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