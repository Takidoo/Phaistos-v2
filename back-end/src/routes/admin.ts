import { Router } from "express";
import { isAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  createAuthorSchema,
  updateAuthorSchema,
  deleteAuthorSchema,
  createStandSchema,
  updateStandSchema,
  deleteStandSchema,
  standParamsSchema,
  createStepSchema,
  deleteStepSchema,
} from "../schemas/admin";
import * as ctrl from "../controllers/admin";

const router = Router();

router.use(isAdmin);

router.get("/authors", ctrl.getAuthors);
router.post("/authors", validate(createAuthorSchema), ctrl.createAuthor);
router.put("/authors", validate(updateAuthorSchema), ctrl.updateAuthor);
router.delete("/authors", validate(deleteAuthorSchema), ctrl.deleteAuthor);

router.get("/stands", ctrl.getStands);
router.post("/stands", validate(createStandSchema), ctrl.createStand);
router.get("/stands/:standId", validate(standParamsSchema, "params"), ctrl.getStandDetails);
router.put("/stands", validate(updateStandSchema), ctrl.updateStand);
router.delete("/stands", validate(deleteStandSchema), ctrl.deleteStand);

router.post("/steps", validate(createStepSchema), ctrl.createStep);
router.delete("/steps", validate(deleteStepSchema), ctrl.deleteStep);

export default router;
