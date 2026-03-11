import { Router } from "express";
import { UnlockQuest, createPlayer, getHomeQuests, submitAnswer, getCurrentEnigma } from "../controllers/player";
import { isValidPlayer } from "../middlewares/auth";

const router = Router();

router.post("/createPlayer", createPlayer);
router.post("/unlockQuest", isValidPlayer, UnlockQuest);
router.get("/quests", isValidPlayer, getHomeQuests);
router.get("/currentStep/:id", isValidPlayer, getCurrentEnigma);
router.post("/submitAnswer", isValidPlayer, submitAnswer);

export default router;