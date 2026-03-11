import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma/prisma';

export const isValidPlayer = (req: Request, res: Response, next: NextFunction) => {
 const authHeader = req.headers.authorization;
 const token = authHeader && authHeader.split(' ')[1];

 if (!token) {
    return res.status(401).json({error: "Token Manquant"});
 }

 try {
    const key = process.env["JWT_SECRET"] || "default_key";
    const decoded = jwt.verify(token, key);
    (req as any).player = decoded;
    next();
 } catch (error) {
    res.status(403).json({error: "Token Invalide"});
 }
}

export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
 const authHeader = req.headers.authorization;
 const token = authHeader && authHeader.split(' ')[1];

 if (!token) {
    return res.status(401).json({error: "Token Manquant"});
 }

 try {
    const key = process.env["JWT_SECRET"] || "default_key";
    const decoded = jwt.verify(token, key);
    const user = await prisma.users.findUnique({
      where: {id: (decoded as any).id}
   });
    
    if (!user || user.role === "Author") {
      return res.status(403).json({error: "Accès refusé"});
    }
    
    (req as any).user = decoded;
    next();
 } catch (error) {
    res.status(403).json({error: "Token Invalide"});
 }
}

export const isValidUser = (req: Request, res: Response, next: NextFunction) => {
 const authHeader = req.headers.authorization;
 const token = authHeader && authHeader.split(' ')[1];

 if (!token) {
    return res.status(401).json({error: "Token Manquant"});
 }

 try {
    const key = process.env["JWT_SECRET"] || "default_key";
    const decoded = jwt.verify(token, key);
    (req as any).user = decoded;
    next();
 } catch (error) {
    res.status(403).json({error: "Token Invalide"});
 }
}