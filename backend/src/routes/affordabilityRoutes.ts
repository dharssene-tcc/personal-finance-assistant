import { Router } from "express";
import {
  checkSpendingAffordability
} from "../controllers/affordabilityController.js";

const router = Router();

router.post("/check", checkSpendingAffordability);

export default router;