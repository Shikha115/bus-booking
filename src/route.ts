import { Router } from "express";
import authRoutes from "@routes/auth.routes";
import userRoutes from "@routes/user.routes";
import busRoutes from "@routes/bus.routes";
import routeRoutes from "@routes/route.routes";
import bookingRoutes from "@routes/booking.routes";
import adminRoutes from "@routes/admin.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/buses", busRoutes);
router.use("/routes", routeRoutes);
router.use("/bookings", bookingRoutes);
router.use("/admin", adminRoutes);

export default router;
