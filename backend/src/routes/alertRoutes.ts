import { Router } from "express";
import {
  fetchAlerts,
  editAlertReadStatus
} from "../controllers/alertController.js";

const router = Router();

router.get("/", fetchAlerts);
router.patch("/:id/read", editAlertReadStatus);

export default router;