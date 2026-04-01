import e from "express";
import { adminProtect } from "../middlewares/adminMiddleware.js";
import { createPost, deletePost, getAllPosts, updatePost } from "../controllers/postControllers.js";

const router = e.Router();

router.post('/', adminProtect, createPost)
router.get('/', adminProtect, getAllPosts);
router.put('/:id', adminProtect, updatePost);
router.delete('/:id', adminProtect, deletePost)

export default router