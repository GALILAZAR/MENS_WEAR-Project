import { Router } from "express";
import { createOrder, getMyOrders } from "../controllers/orderController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

router.get("/mine", authenticate, getMyOrders);
router.post("/", createOrder);

export default router;

