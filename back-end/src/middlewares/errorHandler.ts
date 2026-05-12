import { ErrorRequestHandler } from "express";

export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err && typeof err === "object" && "code" in err) {
    if ((err as any).code === "P2002") {
      res.status(409).json({ error: "Cette valeur est déjà utilisée." });
      return;
    }
    if ((err as any).code === "P2025") {
      res.status(404).json({ error: "Ressource introuvable." });
      return;
    }
  }

  console.error(err);
  res.status(500).json({ error: "Erreur interne du serveur." });
};
