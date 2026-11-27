
import { Request, Response } from "express";

import {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  searchTransactions
} from "../services/transactionService.js";

export async function addTransaction(req: Request, res: Response) {
  try {
    const transaction = await createTransaction(req.body);

    res.status(201).json({
      message: "Transaction created successfully",
      data: transaction
    });
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : "Something went wrong"
    });
  }
}

export async function fetchTransactions(req: Request, res: Response) {
  try {
    const transactions = await getAllTransactions();

    res.status(200).json({
      data: transactions
    });
  } catch {
    res.status(500).json({
      message: "Unable to retrieve transactions"
    });
  }
}

export async function fetchTransactionById(req: Request, res: Response) {
  try {
    const transaction = await getTransactionById(Number(req.params.id));

    if (!transaction) {
      res.status(404).json({ message: "Transaction not found" });
      return;
    }

    res.status(200).json({ data: transaction });
  } catch {
    res.status(500).json({ message: "Unable to retrieve transaction" });
  }
}

export async function editTransaction(req: Request, res: Response) {
  try {
    const transaction = await updateTransaction(
      Number(req.params.id),
      req.body
    );

    res.status(200).json({
      message: "Transaction updated successfully",
      data: transaction
    });
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : "Something went wrong"
    });
  }
}

export async function removeTransaction(req: Request, res: Response) {
  try {
    await deleteTransaction(Number(req.params.id));

    res.status(200).json({
      message: "Transaction deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : "Something went wrong"
    });
  }
}

export async function findTransactions(req: Request, res: Response) {
  try {
    const search = String(req.query.search ?? "");

    const transactions = await searchTransactions(search);

    res.status(200).json({ data: transactions });
  } catch {
    res.status(500).json({
      message: "Unable to search transactions"
    });
  }
}
