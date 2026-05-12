import { RequestHandler } from "express";
import { verifyToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";
import { AppError } from "./errorHandler";

function extractToken(authHeader: string | undefined): string {
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError(401, "Token manquant.");
  }
  return authHeader.slice(7);
}

export const isValidUser: RequestHandler = (req, _res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    const payload = verifyToken(token);
    req.user = { id: payload.id as number, username: payload.username as string };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(403, "Token invalide."));
  }
};

export const isValidPlayer: RequestHandler = (req, _res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    const payload = verifyToken(token);
    req.player = { id: payload.id as string, username: payload.username as string };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(403, "Token invalide."));
  }
};

export const isAdmin: RequestHandler = async (req, _res, next) => {
  try {
    const token = extractToken(req.headers.authorization);
    const payload = verifyToken(token);
    const user = await prisma.users.findUnique({ where: { id: payload.id as number } });
    if (!user || user.role !== "Admin") {
      throw new AppError(403, "Accès réservé aux administrateurs.");
    }
    req.user = { id: user.id, username: user.username };
    next();
  } catch (err) {
    next(err instanceof AppError ? err : new AppError(403, "Token invalide."));
  }
};
