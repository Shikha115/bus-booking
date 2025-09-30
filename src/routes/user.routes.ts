import { Router } from "express";
import { authenticate } from "@middleware/auth.middleware";
import {
  getUserProfile,
  updateUserProfile,
  getUserBookings,
} from "@controllers/user.controller";

const router = Router();

router.get("/profile", authenticate, getUserProfile);
router.put("/profile", authenticate, updateUserProfile);
router.get("/bookings", authenticate, getUserBookings);

export default router;
