import jwt from "jsonwebtoken";
import { env } from "../config/env";

type UserPayload = { id: number; username: string };
type PlayerPayload = { id: string; username: string };

export function signUser(payload: UserPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "24h" });
}

export function signPlayer(payload: PlayerPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): jwt.JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
}
