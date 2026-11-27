import { Request, Response } from "express";
import {
  createBudget,
  getAllBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getBudgetSpending
} from "../services/budgetService.js";

export async function addBudget(req: Request, res: Response) {
  try {
    const budget = await createBudget(req.body);
    res.status(201).json(budget);
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : "Unable to create budget"
    });
  }
}

export async function fetchBudgets(req: Request, res: Response) {
  try {
    const budgets = await getAllBudgets();
    res.json(budgets);
  } catch {
    res.status(500).json({ message: "Unable to retrieve budgets" });
  }
}

export async function fetchBudgetById(req: Request, res: Response) {
  try {
    const budget = await getBudgetById(Number(req.params.id));
    res.json(budget);
  } catch (error) {
    res.status(404).json({
      message: error instanceof Error ? error.message : "Unable to retrieve budget"
    });
  }
}

export async function editBudget(req: Request, res: Response) {
  try {
    const budget = await updateBudget(Number(req.params.id), req.body);
    res.json(budget);
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : "Unable to update budget"
    });
  }
}

export async function removeBudget(req: Request, res: Response) {
  try {
    const result = await deleteBudget(Number(req.params.id));
    res.json(result);
  } catch (error) {
    res.status(404).json({
      message: error instanceof Error ? error.message : "Unable to delete budget"
    });
  }
}

export async function fetchBudgetSpending(req: Request, res: Response) {
  try {
    const summary = await getBudgetSpending(Number(req.params.id));
    res.json(summary);
  } catch (error) {
    res.status(404).json({
      message: error instanceof Error ? error.message : "Unable to retrieve budget spending"
    });
  }
}