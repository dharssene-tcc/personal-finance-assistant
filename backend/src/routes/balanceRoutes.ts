
import { Router } from "express";
import { fetchBalance } from "../controllers/balanceController.js";

const router = Router();

router.get("/", fetchBalance);

export default router;
