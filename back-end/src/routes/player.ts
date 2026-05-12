import { Router } from "express";
import { isValidPlayer } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  createPlayerSchema,
  unlockQuestSchema,
  currentStepParamsSchema,
  submitAnswerSchema,
  updateProfileSchema,
} from "../schemas/player";
import * as ctrl from "../controllers/player";

const router = Router();

router.post("/createPlayer", validate(createPlayerSchema), ctrl.createPlayer);
router.post("/unlockQuest", isValidPlayer, validate(unlockQuestSchema), ctrl.unlockQuest);
router.get("/quests", isValidPlayer, ctrl.getQuests);
router.get("/currentStep/:id", isValidPlayer, validate(currentStepParamsSchema, "params"), ctrl.getCurrentEnigma);
router.post("/submitAnswer", isValidPlayer, validate(submitAnswerSchema), ctrl.submitAnswer);
router.get("/me", isValidPlayer, ctrl.getPlayerProfile);
router.put("/me", isValidPlayer, validate(updateProfileSchema), ctrl.updatePlayerProfile);

export default router;
