import { RequestHandler } from "express";
import * as playerService from "../services/player";

export const createPlayer: RequestHandler = async (req, res) => {
  const result = await playerService.createPlayer(req.body.username);
  res.status(201).json(result);
};

export const getQuests: RequestHandler = async (req, res) => {
  const quests = await playerService.getQuests(req.player!.id);
  res.json(quests);
};

export const unlockQuest: RequestHandler = async (req, res) => {
  await playerService.unlockQuest(req.player!.id, req.body.standId);
  res.json({ message: "Quête débloquée avec succès" });
};

export const getCurrentEnigma: RequestHandler = async (req, res) => {
  const step = await playerService.getCurrentStep(req.player!.id, req.params.id as string);
  res.json(step);
};

export const submitAnswer: RequestHandler = async (req, res) => {
  const result = await playerService.submitAnswer(
    req.player!.id,
    req.body.standId,
    req.body.answerIndex
  );
  res.json(result);
};

export const getPlayerProfile: RequestHandler = async (req, res) => {
  const profile = await playerService.getProfile(req.player!.id);
  res.json(profile);
};

export const updatePlayerProfile: RequestHandler = async (req, res) => {
  const player = await playerService.updateProfile(req.player!.id, req.body.username);
  res.json({ message: "Profil mis à jour avec succès", username: player.username });
};
