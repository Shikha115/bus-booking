import { Router } from "express";
import { authenticate } from "@middleware/auth.middleware";
import { authorize } from "@middleware/authorize.middleware";
import {
  createBooking,
  getBookingById,
  cancelBooking,
  getBookingReceipt,
} from "@controllers/booking.controller";

const router = Router();

router.post("/", authenticate, authorize(["user", "admin", "bus_operator"]), createBooking);
router.get("/:id", authenticate, getBookingById);
router.patch("/:id/cancel", authenticate, authorize(["user", "admin", "bus_operator"]), cancelBooking);
router.get("/:id/receipt", authenticate, getBookingReceipt);

export default router;
