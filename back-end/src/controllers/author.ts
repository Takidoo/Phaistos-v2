import { RequestHandler } from "express";
import * as authorService from "../services/author";

export const login: RequestHandler = async (req, res) => {
  const token = await authorService.login(req.body);
  res.json({ token });
};

export const createStand: RequestHandler = async (req, res) => {
  const stand = await authorService.createStand(req.user!.id, req.body);
  res.status(201).json(stand);
};

export const addStep: RequestHandler = async (req, res) => {
  const step = await authorService.addStep(req.user!.id, req.body);
  res.status(201).json(step);
};
