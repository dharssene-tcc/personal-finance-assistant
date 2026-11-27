
import { Router } from "express";

import {
  addTransaction,
  fetchTransactions,
  fetchTransactionById,
  editTransaction,
  removeTransaction,
  findTransactions
} from "../controllers/transactionController.js";

const router = Router();

router.post("/", addTransaction);

router.get("/", fetchTransactions);

router.get("/search", findTransactions);

router.get("/:id", fetchTransactionById);

router.put("/:id", editTransaction);

router.delete("/:id", removeTransaction);

export default router;
