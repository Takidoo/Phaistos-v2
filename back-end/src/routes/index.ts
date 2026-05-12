import { Router } from "express";
import authorRoutes from "./author";
import adminRoutes from "./admin";
import playerRoutes from "./player";

const router = Router();

router.use("/author", authorRoutes);
router.use("/admin", adminRoutes);
router.use("/player", playerRoutes);

export default router;
