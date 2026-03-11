import { Router } from "express";
import { 
    GetAllAuthors,
    CreateAuthor, 
    DeleteAuthor, 
    UpdateAuthor,
    GetAllStands,
    GetStandDetails,
    CreateStand,
    UpdateStand,
    DeleteStand,
    CreateStep,
    DeleteStep
} from "../controllers/admin";
import { isAdmin } from "../middlewares/auth";

const router = Router();

// Routes pour les auteurs
router.get("/authors", isAdmin, GetAllAuthors);
router.post("/authors", isAdmin, CreateAuthor);
router.put("/authors", isAdmin, UpdateAuthor);
router.delete("/authors", isAdmin, DeleteAuthor);

// Routes pour les stands
router.get("/stands", isAdmin, GetAllStands);
router.post("/stands", isAdmin, CreateStand);
router.get("/stands/:standId", isAdmin, GetStandDetails);
router.put("/stands", isAdmin, UpdateStand);
router.delete("/stands", isAdmin, DeleteStand);

// Routes pour les steps/questions
router.post("/steps", isAdmin, CreateStep);
router.delete("/steps", isAdmin, DeleteStep);

export default router;
