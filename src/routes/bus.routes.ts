import { Router } from "express";
import { authenticate } from "@middleware/auth.middleware";
import { authorize } from "@middleware/authorize.middleware";
import {
  getBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
  searchBuses,
} from "@controllers/bus.controller";

const router = Router();

router.get("/", authenticate, getBuses);
router.get("/search", authenticate, searchBuses);
router.get("/:id", authenticate, getBusById);
router.post("/", authenticate, authorize(["admin", "bus_operator"]), createBus);
router.put("/:id", authenticate, authorize(["admin", "bus_operator"]), updateBus);
router.delete("/:id", authenticate, authorize(["admin"]), deleteBus);

export default router;
