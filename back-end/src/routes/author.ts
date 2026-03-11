import { Router } from "express";
import { createStand,login, addStep } from "../controllers/author";
import { isValidUser } from "../middlewares/auth";

const router = Router();

router.post("/createStand", isValidUser, createStand)
router.post("/addStep", isValidUser, addStep)
router.post("/login", login)

export default router;