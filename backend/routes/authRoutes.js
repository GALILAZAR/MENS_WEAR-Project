import { Router } from "express";
import { register, login, getMe, getLoginHistory } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.get("/login-history", authenticate, getLoginHistory);

export default router;
