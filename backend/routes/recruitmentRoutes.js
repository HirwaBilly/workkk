import e from "express";
import { adminProtect } from "../middlewares/adminMiddleware.js";
import { createRecruitment, deleteRecruitment, getAllRecruitments, updateRecruitment } from "../controllers/recruitmentControllers.js";

const router = e.Router();

router.get("/", adminProtect, getAllRecruitments);
router.post("/", adminProtect, createRecruitment);
router.put("/:id", adminProtect, updateRecruitment);
router.delete("/:id", adminProtect, deleteRecruitment);

export default router;
