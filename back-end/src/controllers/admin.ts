import { RequestHandler } from "express";
import * as adminService from "../services/admin";

export const getAuthors: RequestHandler = async (_req, res) => {
  const authors = await adminService.getAllAuthors();
  res.json(authors);
};

export const createAuthor: RequestHandler = async (req, res) => {
  const author = await adminService.createAuthor(req.body);
  res.status(201).json(author);
};

export const updateAuthor: RequestHandler = async (req, res) => {
  const author = await adminService.updateAuthor(req.body);
  res.json(author);
};

export const deleteAuthor: RequestHandler = async (req, res) => {
  await adminService.deleteAuthor(req.body.authorId);
  res.status(204).send();
};

export const getStands: RequestHandler = async (_req, res) => {
  const stands = await adminService.getAllStands();
  res.json(stands);
};

export const getStandDetails: RequestHandler = async (req, res) => {
  const stand = await adminService.getStandDetails(req.params.standId as string);
  res.json(stand);
};

export const createStand: RequestHandler = async (req, res) => {
  const stand = await adminService.createStand(req.body);
  res.status(201).json(stand);
};

export const updateStand: RequestHandler = async (req, res) => {
  const stand = await adminService.updateStand(req.body);
  res.json(stand);
};

export const deleteStand: RequestHandler = async (req, res) => {
  await adminService.deleteStand(req.body.standId);
  res.status(204).send();
};

export const createStep: RequestHandler = async (req, res) => {
  const step = await adminService.createStep(req.body);
  res.status(201).json(step);
};

export const deleteStep: RequestHandler = async (req, res) => {
  await adminService.deleteStep(req.body.stepId);
  res.status(204).send();
};
