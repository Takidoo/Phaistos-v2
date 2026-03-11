import {prisma} from '../../prisma/prisma';
import { Request, Response } from 'express';
import "dotenv/config";
import { Roles } from '../../generated/prisma/enums';
import Bcrypt from "bcrypt";

/**
 * Récupère tous les auteurs
 */
export const GetAllAuthors = async (req: Request, res: Response) => {
    try {
        const authors = await prisma.users.findMany({
            where: { role: Roles.Author },
            select: {
                id: true,
                username: true,
                role: true,
                stands: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
        res.status(200).json(authors);
    } catch (error) {
        res.status(500).json({error: "Impossible de récupérer les auteurs"});
    }
};

/**
 * Crée un nouvel auteur
 */
export const CreateAuthor = async (req: Request, res: Response) => {
    const {username,password} = req.body;
    if (!username || !password) {
        return res.status(400).json({error: "Username et password sont requis"});
    }
    try {
        const hashed_pass = await Bcrypt.hash(password, 10)
        const author = await prisma.users.create({
            data: {
                username: username,
                password: hashed_pass,
                role: Roles.Author
            }
        })
        res.status(200).json({success: "Auteur créé avec succès", author: {id: author.id, username: author.username}})
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(400).json({error: "Cet utilisateur existe déjà"});
        }
        res.status(500).json({error: "Impossible de créer l'auteur"})
    }
}

/**
 * Supprime un auteur
 */
export const DeleteAuthor = async (req: Request, res: Response) => {
    const {userId} = req.body;
    if (!userId) {
        return res.status(400).json({error: "userId est requis"});
    }
    try {
        await prisma.users.delete({
            where: {id: userId}
        })
        res.status(200).json({success: "Auteur supprimé avec succès"})
    } catch (error) {
        res.status(500).json({error: "Impossible de supprimer l'auteur"})
    }
}

/**
 * Met à jour un auteur
 */
export const UpdateAuthor = async (req: Request, res: Response) => {
    const {userId, username} = req.body;
    if (!userId) {
        return res.status(400).json({error: "userId est requis"});
    }
    try {
        const author = await prisma.users.update({
            where: {id: userId},
            data: {
                username: username
            }
        })
        res.status(200).json({success: "Auteur mis à jour avec succès", author})
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(400).json({error: "Cet username est déjà utilisé"});
        }
        res.status(500).json({error: "Impossible de mettre à jour l'auteur"})
    }
}

/**
 * Récupère tous les stands
 */
export const GetAllStands = async (req: Request, res: Response) => {
    try {
        const stands = await prisma.stands.findMany({
            include: {
                owner: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
        res.status(200).json(stands);
    } catch (error) {
        res.status(500).json({error: "Impossible de récupérer les stands"});
    }
};

/**
 * Récupère les détails d'un stand
 */
export const GetStandDetails = async (req: Request, res: Response) => {
    const {standId} = req.params;
    if (!standId) {
        return res.status(400).json({error: "standId est requis"});
    }
    try {
        const stand = await prisma.stands.findUnique({
            where: {id: standId as string},
            include: {
                owner: {
                    select: {
                        id: true,
                        username: true
                    }
                },
                steps: {
                    orderBy: {order: 'asc'}
                }
            }
        });
        if (!stand) {
            return res.status(404).json({error: "Stand non trouvé"});
        }
        res.status(200).json(stand);
    } catch (error) {
        res.status(500).json({error: "Impossible de récupérer le stand"});
    }
};

/**
 * Met à jour un stand
 */
export const UpdateStand = async (req: Request, res: Response) => {
    const {standId, name, tease, description} = req.body;
    if (!standId) {
        return res.status(400).json({error: "standId est requis"});
    }
    try {
        const stand = await prisma.stands.update({
            where: {id: standId},
            data: {
                name: name,
                tease: tease,
                description: description
            }
        })
        res.status(200).json({success: "Stand mis à jour avec succès", stand})
    } catch (error) {
        res.status(500).json({error: "Impossible de mettre à jour le stand"})
    }
}

/**
 * Supprime un stand
 */
export const DeleteStand = async (req: Request, res: Response) => {
    const {standId} = req.body;
    if (!standId) {
        return res.status(400).json({error: "standId est requis"});
    }
    try {
        await prisma.stands.delete({
            where: {id: standId as string}
        })
        res.status(200).json({success: "Stand supprimé avec succès"})
    } catch (error: any) {
        console.error("Erreur suppression stand:", error);
        res.status(500).json({error: error.message || "Impossible de supprimer le stand"})
    }
}

/**
 * Crée un stand
 */
export const CreateStand = async (req: Request, res: Response) => {
    const {name, tease, description, ownerId} = req.body;
    if (!name || !ownerId) {
        return res.status(400).json({error: "name et ownerId sont requis"});
    }
    try {
        const stand = await prisma.stands.create({
            data: {
                name: name,
                tease: tease,
                description: description,
                ownerId: ownerId
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        })
        res.status(200).json({success: "Stand créé avec succès", stand})
    } catch (error) {
        res.status(500).json({error: "Impossible de créer le stand"})
    }
}

/**
 * Crée une question/step pour un stand
 */
export const CreateStep = async (req: Request, res: Response) => {
    const {standId, question, choices, answer, order} = req.body;
    if (!standId || !question || !choices || choices.length === 0 || answer === undefined || order === undefined) {
        return res.status(400).json({error: "standId, question, choices (array), answer (index), et order sont requis"});
    }
    try {
        const step = await prisma.steps.create({
            data: {
                standId: standId,
                question: question,
                choices: choices,
                answer: answer,
                order: order
            }
        })
        res.status(200).json({success: "Question créée avec succès", step})
    } catch (error: any) {
        console.error("Erreur création step:", error);
        res.status(500).json({error: "Impossible de créer la question"})
    }
}

/**
 * Supprime une question/step
 */
export const DeleteStep = async (req: Request, res: Response) => {
    const {stepId} = req.body;
    if (!stepId) {
        return res.status(400).json({error: "stepId est requis"});
    }
    try {
        await prisma.steps.delete({
            where: {id: stepId}
        })
        res.status(200).json({success: "Question supprimée avec succès"})
    } catch (error: any) {
        console.error("Erreur suppression step:", error);
        res.status(500).json({error: "Impossible de supprimer la question"})
    }
}