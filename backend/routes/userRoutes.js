import e from "express";
import { adminLogin, adminLogout, createUser, deleteUser, getAllUsers, updateUser } from "../controllers/userControllers.js";
import { adminProtect } from "../middlewares/adminMiddleware.js";

const router = e.Router();

router.post('/admin/login', adminLogin);
router.get('/admin/logout', adminProtect, adminLogout);
router.get('/', adminProtect, getAllUsers);
router.post('/', adminProtect, createUser);
router.put('/:id', adminProtect, updateUser);
router.delete('/:id', adminProtect, deleteUser);


export default router
