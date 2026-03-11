import {prisma} from '../../prisma/prisma';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import "dotenv/config";


export const login = async (req: Request, res: Response) => {
    const {username, password} = req.body;
    if(!username || !password) {
        return res.status(401).json({error: "Indentifiants incorrect"})
    }

    try {
        const user = await prisma.users.findUnique({
            where: {username, password}
        })

        if (!user) {
            return res.status(401).json({error: "Indentifiants incorrect"})
        }

        const key = process.env["JWT_SECRET"] || "default_key";
        const token = jwt.sign({id: user.id, username: user.username}, key);
        res.status(200).send({token: token})
    } catch (error) {
        return res.status(500).json({ error: "Utilisateur introuvable" });
    }
}
export const createStand = async (req: Request, res: Response) => {
    const user = (req as any).user
    if(!user) {
        return res.status(401).json({error: "Utilisateur invalide"})
    }

    try {
        const {name} = req.body;
        const stand = await prisma.stands.create({
            data: {
                ownerId: user.id,
                name: name,
            }
        })
        return res.status(200).json(stand);
    } catch(error) {
        return res.status(500).json({ error: "Erreur lors de la mise à jour de la quête" });
    }
}
export const addStep = async (req: Request, res: Response) => {
    const { standId, question, choices, answer } = req.body;
    const userId = (req as any).user.id;

    try {
        const stand = await prisma.stands.findUnique({
            where: { id: standId }
        });

        if (!stand || stand.ownerId !== userId) {
            return res.status(403).json({ error: "Vous n'avez pas l'autorisation de modifier ce stand." });
        }

        const stepCount = await prisma.steps.count({
            where: { standId: standId }
        });

        const newStep = await prisma.steps.create({
            data: {
                standId: standId,
                question: question,
                choices: choices,
                answer: answer, 
                order: stepCount + 1 
            }
        });

        return res.status(201).json({
            message: "Étape ajoutée avec succès !",
            step: newStep
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erreur lors de la création de l'étape." });
    }
};