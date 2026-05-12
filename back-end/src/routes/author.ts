import { Router } from "express";
import { isValidUser } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { loginSchema, createStandSchema, addStepSchema } from "../schemas/author";
import * as ctrl from "../controllers/author";

const router = Router();

router.post("/login", validate(loginSchema), ctrl.login);
router.post("/createStand", isValidUser, validate(createStandSchema), ctrl.createStand);
router.post("/addStep", isValidUser, validate(addStepSchema), ctrl.addStep);

export default router;
