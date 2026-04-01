import e from "express";
import { createDepartment, deleteDepartment, getAllDepartments, updateDeaprtment } from "../controllers/departmentControllers.js";
import { adminProtect } from "../middlewares/adminMiddleware.js";

const router = e.Router();

router.get('/getAll', adminProtect, getAllDepartments);
router.post('/', adminProtect, createDepartment);
router.put('/:id', adminProtect, updateDeaprtment);
router.delete('/:id', adminProtect, deleteDepartment);

export default router;