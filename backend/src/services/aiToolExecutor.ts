import { createBudget } from "./budgetService.js";
import { Category } from "../models/index.js";
import { updateBudget } from "./budgetService.js";
import { deleteBudget } from "./budgetService.js";

import {
  createTransaction,
  getTransactionById,
  updateTransaction,
  deleteTransaction
} from "./transactionService.js";

import { getBalanceSummary } from "./balanceService.js";
import { getTransactionSummary } from "./summaryService.js";
import { checkAffordability } from "./affordabilityService.js";

import {
  getAllBudgets,
  getBudgetSpending
} from "./budgetService.js";

import { getAllAlerts } from "./alertService.js";

// Convert and validate tool arguments
function parseArguments(rawArguments: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(rawArguments);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    throw new Error("Invalid tool arguments");
  }

  return parsed as Record<string, unknown>;
}

// Validate required string fields
function getString(
  args: Record<string, unknown>,
  field: string
): string {
  const value = args[field];

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field} is required`);
  }

  return value.trim();
}

// Validate positive integer IDs
function getId(args: Record<string, unknown>): number {
  const id = args.id;

  if (
    typeof id !== "number" ||
    !Number.isInteger(id) ||
    id <= 0
  ) {
    throw new Error("A valid ID is required");
  }

  return id;
}


function parseDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Date must be in YYYY-MM-DD format");
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error("Invalid date");
  }

  return date;
}


// Find category using its name and transaction type
async function getCategoryId(
  name: string,
  type: "CREDIT" | "DEBIT"
): Promise<number> {
  const category = await Category.findOne({
    where: {
      name,
      type
    }
  });

  if (!category) {
    throw new Error(
      `Category '${name}' not found for ${type} transactions`
    );
  }

  return category.id;
}

// Execute the selected AI tool
export async function executeFinanceTool(
  toolName: string,
  rawArguments: string
) {
  const args = parseArguments(rawArguments);

  switch (toolName) {

    // CREATE TRANSACTION
    case "create_transaction": {
      const type = getString(args, "type");

      if (type !== "CREDIT" && type !== "DEBIT") {
        throw new Error("Invalid transaction type");
      }

      const amount = getString(args, "amount");
      const description = getString(args, "description");
      const category = getString(args, "category");

      const categoryId = await getCategoryId(category, type);

      const transactionDate =
        args.date === null
          ? new Date()
          : parseDate(getString(args, "date"));

      return await createTransaction({
        categoryId,
        description,
        amount,
        type,
        transactionDate
      });
    }

    // UPDATE TRANSACTION
    case "update_transaction": {
      const id = getId(args);

      const existingTransaction = await getTransactionById(id);

      const categoryName = args.category;

      let categoryId = existingTransaction.categoryId;

      if (categoryName !== null) {
        if (
          typeof categoryName !== "string" ||
          !categoryName.trim()
        ) {
          throw new Error("Invalid category");
        }

        categoryId = await getCategoryId(
          categoryName.trim(),
          existingTransaction.type
        );
      }

      const amount =
        args.amount === null
          ? undefined
          : getString(args, "amount");

      const description =
        args.description === null
          ? undefined
          : getString(args, "description");

      const transactionDate =
        args.date === null
          ? undefined
          : parseDate(getString(args, "date"));

      return await updateTransaction(id, {
        categoryId,
        amount,
        description,
        transactionDate
      });
    }

    // DELETE TRANSACTION
    case "delete_transaction": {
      const id = getId(args);

      const transaction = await getTransactionById(id);

      // Do not delete immediately.
      // The chatbot must obtain explicit confirmation first.
      return {
        requiresConfirmation: true,
        action: "DELETE_TRANSACTION",
        transactionId: id,
        transaction,
        message: "Please confirm before deleting this transaction."
      };
    }

    // GET BALANCE
    case "get_balance": {
      return await getBalanceSummary();
    }

    // GET TRANSACTION SUMMARY
    case "get_transaction_summary": {
      const startDate = getString(args, "startDate");
      const endDate = getString(args, "endDate");

      parseDate(startDate);
      parseDate(endDate);

      if (startDate > endDate) {
        throw new Error("Start date cannot be after end date");
      }

      const type = args.type;

      if (
        type !== null &&
        type !== "CREDIT" &&
        type !== "DEBIT"
      ) {
        throw new Error("Invalid transaction type");
      }

      const categoryId = args.categoryId;

      if (
        categoryId !== null &&
        (
          typeof categoryId !== "number" ||
          !Number.isInteger(categoryId) ||
          categoryId <= 0
        )
      ) {
        throw new Error("Invalid category ID");
      }

      return await getTransactionSummary({
        startDate,
        endDate,
        ...(type !== null && { type }),
        ...(categoryId !== null && { categoryId })
      });
    }

    // CHECK AFFORDABILITY
    case "check_affordability": {
      const amount = getString(args, "amount");

      return await checkAffordability(amount);
    }

    // GET BUDGETS
    case "get_budgets": {
      const budgets = await getAllBudgets();

      const budgetDetails = await Promise.all(
        budgets.map(budget => getBudgetSpending(budget.id))
      );

      return budgetDetails;
    }

    case "create_budget": {
  const categoryName = getString(args, "category");
  const amount = getString(args, "amount");
  const period = getString(args, "period");
  const startDate = getString(args, "startDate");
  const endDate = getString(args, "endDate");

  if (period !== "WEEKLY" && period !== "MONTHLY") {
    throw new Error("Budget period must be WEEKLY or MONTHLY");
  }

  const category = await Category.findOne({
    where: {
      name: categoryName,
      type: "DEBIT"
    }
  });

  if (!category) {
    throw new Error(`Expense category "${categoryName}" not found`);
  }

  const budget = await createBudget({
    categoryId: category.id,
    amount,
    period,
    startDate,
    endDate
  });

  return {
    success: true,
    message: "Budget created successfully",
    budget
  };
}

case "update_budget": {
  const id = getId(args, "id");

  const updates: {
    amount?: string;
    period?: "WEEKLY" | "MONTHLY";
    startDate?: string;
    endDate?: string;
  } = {};

  if (args.amount !== null) {
    updates.amount = getString(args, "amount");
  }

  if (args.period !== null) {
    const period = getString(args, "period");

    if (period !== "WEEKLY" && period !== "MONTHLY") {
      throw new Error("Budget period must be WEEKLY or MONTHLY");
    }

    updates.period = period;
  }

  if (args.startDate !== null) {
    updates.startDate = getString(args, "startDate");
  }

  if (args.endDate !== null) {
    updates.endDate = getString(args, "endDate");
  }

  const budget = await updateBudget(id, updates);

  return {
    success: true,
    message: "Budget updated successfully",
    budget
  };
}

case "delete_budget": {
  const id = getId(args, "id");

  const budget = await getBudgetById(id);

  return {
    requiresConfirmation: true,
    action: "DELETE_BUDGET",
    budgetId: id,
    budget,
    message: "Please confirm before deleting this budget."
  };
}

    // GET ALERTS
    case "get_alerts": {
      return await getAllAlerts();
    }

    default:
      throw new Error(`Unknown finance tool: ${toolName}`);
  }
}
