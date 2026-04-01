import e from "express";
import { adminProtect } from "../middlewares/adminMiddleware.js";
import { createStaff, deleteStaff, getAllStaff, updateStaff } from "../controllers/staffControllers.js";

const router = e.Router();

router.get("/", adminProtect, getAllStaff);
router.post("/", adminProtect, createStaff);
router.put("/:id", adminProtect, updateStaff);
router.delete("/:id", adminProtect, deleteStaff);

export default router;
