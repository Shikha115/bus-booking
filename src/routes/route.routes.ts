import { Router } from "express";
import { authenticate } from "@middleware/auth.middleware";
import { authorize } from "@middleware/authorize.middleware";
import {
  getRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  searchRoutes,
} from "@controllers/route.controller";

const router = Router();

router.get("/", authenticate, getRoutes);
router.get("/:id", authenticate, getRouteById);
router.post(
  "/",
  authenticate,
  authorize(["admin", "bus_operator"]),
  createRoute
);
router.put(
  "/:id",
  authenticate,
  authorize(["admin", "bus_operator"]),
  updateRoute
);
router.delete("/:id", authenticate, authorize(["admin"]), deleteRoute);
router.get("/search", authenticate, searchRoutes);

export default router;
