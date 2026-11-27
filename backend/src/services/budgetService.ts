import { Op } from "sequelize";
import Decimal from "decimal.js";
import { Budget, Category, Transaction } from "../models/index.js";
import { evaluateFinancialAlerts } from "./alertService.js";

export interface CreateBudgetInput {
  categoryId: number;
  amount: string;
  period: "WEEKLY" | "MONTHLY";
  startDate: string;
  endDate: string;
}

export type UpdateBudgetInput = Partial<CreateBudgetInput>;

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function validateBudgetInput(data: CreateBudgetInput) {
  if (
    !/^\d+(\.\d{1,2})?$/.test(data.amount) ||
    !new Decimal(data.amount).greaterThan(0)
  ) {
    throw new Error("Budget amount must be greater than zero");
  }

  if (!["WEEKLY", "MONTHLY"].includes(data.period)) {
    throw new Error("Invalid budget period");
  }

  if (
    !isValidDate(data.startDate) ||
    !isValidDate(data.endDate) ||
    data.startDate > data.endDate
  ) {
    throw new Error("Invalid budget date range");
  }
}

async function validateCategory(categoryId: number) {
  const category = await Category.findByPk(categoryId);

  if (!category) {
    throw new Error("Category not found");
  }

  if (category.type !== "DEBIT") {
    throw new Error("Budgets can only be created for expense categories");
  }
}

export async function createBudget(data: CreateBudgetInput) {
  validateBudgetInput(data);
  await validateCategory(data.categoryId);

  const budget = await Budget.create(data);

  await evaluateFinancialAlerts();

  return budget;
}

export async function getAllBudgets() {
  return Budget.findAll({
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ],
    order: [["createdAt", "DESC"]]
  });
}

export async function getBudgetById(id: number) {
  const budget = await Budget.findByPk(id, {
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ]
  });

  if (!budget) {
    throw new Error("Budget not found");
  }

  return budget;
}

export async function updateBudget(
  id: number,
  data: UpdateBudgetInput
) {
  const budget = await Budget.findByPk(id);

  if (!budget) {
    throw new Error("Budget not found");
  }

  const updatedData: CreateBudgetInput = {
    categoryId: data.categoryId ?? budget.categoryId,
    amount: data.amount ?? String(budget.amount),
    period: data.period ?? budget.period,
    startDate: data.startDate ?? String(budget.startDate),
    endDate: data.endDate ?? String(budget.endDate)
  };

  validateBudgetInput(updatedData);
  await validateCategory(updatedData.categoryId);

  await budget.update(updatedData);

  await evaluateFinancialAlerts();

  return budget;
}

export async function deleteBudget(id: number) {
  const budget = await Budget.findByPk(id);

  if (!budget) {
    throw new Error("Budget not found");
  }

  await budget.destroy();

  return {
    message: "Budget deleted successfully"
  };
}

export async function getBudgetSpending(id: number) {
  const budget = await getBudgetById(id);

  const start = new Date(`${budget.startDate}T00:00:00`);
  const endExclusive = new Date(`${budget.endDate}T00:00:00`);

  endExclusive.setDate(endExclusive.getDate() + 1);

  const transactions = await Transaction.findAll({
    where: {
      categoryId: budget.categoryId,
      type: "DEBIT",
      transactionDate: {
        [Op.gte]: start,
        [Op.lt]: endExclusive
      }
    },
    attributes: ["amount"]
  });

  let spent = new Decimal(0);

  for (const transaction of transactions) {
    spent = spent.plus(transaction.amount);
  }

  const budgetAmount = new Decimal(budget.amount);
  const remaining = budgetAmount.minus(spent);
  const percentage = spent.dividedBy(budgetAmount).times(100);

  let status: "NORMAL" | "WARNING" | "EXCEEDED" = "NORMAL";

  if (spent.greaterThanOrEqualTo(budgetAmount)) {
    status = "EXCEEDED";
  } else if (percentage.greaterThanOrEqualTo(80)) {
    status = "WARNING";
  }

  const category = await Category.findByPk(budget.categoryId);

  return {
    budgetId: budget.id,
    category: category?.name ?? "Unknown",
    budgetAmount: budgetAmount.toFixed(2),
    spent: spent.toFixed(2),
    remaining: remaining.toFixed(2),
    percentage: percentage.toDecimalPlaces(2).toFixed(2),
    status,
    period: budget.period,
    startDate: budget.startDate,
    endDate: budget.endDate
  };
}