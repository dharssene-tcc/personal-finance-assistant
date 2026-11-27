import { Router } from "express";
import {
  addBudget,
  fetchBudgets,
  fetchBudgetById,
  editBudget,
  removeBudget,
  fetchBudgetSpending
} from "../controllers/budgetController.js";

const router = Router();

router.post("/", addBudget);
router.get("/", fetchBudgets);

router.get("/:id/spending", fetchBudgetSpending);
router.get("/:id", fetchBudgetById);

router.put("/:id", editBudget);
router.delete("/:id", removeBudget);

export default router;