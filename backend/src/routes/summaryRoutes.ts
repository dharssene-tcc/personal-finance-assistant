
import { Router } from "express";
import { fetchTransactionSummary } from "../controllers/summaryController.js";

const router = Router();

router.get("/", fetchTransactionSummary);

export default router;
