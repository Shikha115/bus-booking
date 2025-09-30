import { Router } from "express";
import { authenticate } from "@middleware/auth.middleware";
import { authorize } from "@middleware/authorize.middleware";
import {
  getDashboardStats,
  getAllBookings,
  modifyBooking,
} from "@controllers/admin.controller";

const router = Router();

router.get("/dashboard", authenticate, authorize(["admin"]), getDashboardStats);
router.get("/bookings", authenticate, authorize(["admin"]), getAllBookings);
router.put("/bookings/:id", authenticate, authorize(["admin"]), modifyBooking);

export default router;
