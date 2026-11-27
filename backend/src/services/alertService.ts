import { Op } from "sequelize";
import Decimal from "decimal.js";
import {
  Alert,
  AppSettings,
  Budget,
  Transaction
} from "../models/index.js";

async function createAlertIfNeeded(
  type: "LOW_BALANCE" | "BUDGET_WARNING" | "BUDGET_EXCEEDED",
  message: string
) {
  const existingAlert = await Alert.findOne({
    where: {
      type,
      message,
      isRead: false
    }
  });

  if (!existingAlert) {
    await Alert.create({
      type,
      message,
      isRead: false
    });
  }
}

export async function evaluateBudgetAlerts() {
  const budgets = await Budget.findAll();

  for (const budget of budgets) {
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
    const percentage = spent.dividedBy(budgetAmount).times(100);

    if (spent.greaterThanOrEqualTo(budgetAmount)) {
      await createAlertIfNeeded(
        "BUDGET_EXCEEDED",
        `Budget exceeded for category ID ${budget.categoryId}. Spent ₹${spent.toFixed(2)} against ₹${budgetAmount.toFixed(2)}.`
      );
    } else if (percentage.greaterThanOrEqualTo(80)) {
      await createAlertIfNeeded(
        "BUDGET_WARNING",
        `Budget warning for category ID ${budget.categoryId}. You have spent ${percentage.toFixed(2)}% of your budget.`
      );
    }
  }
}

export async function evaluateLowBalanceAlert() {
  const settings = await AppSettings.findByPk(1);

  if (!settings) {
    throw new Error("Application settings not found");
  }

  const transactions = await Transaction.findAll({
    attributes: ["amount", "type"]
  });

  let totalIncome = new Decimal(0);
  let totalExpenses = new Decimal(0);

  for (const transaction of transactions) {
    const amount = new Decimal(transaction.amount);

    if (transaction.type === "CREDIT") {
      totalIncome = totalIncome.plus(amount);
    } else {
      totalExpenses = totalExpenses.plus(amount);
    }
  }

  const currentBalance = new Decimal(settings.openingBalance)
    .plus(totalIncome)
    .minus(totalExpenses);

  const minimumBalance = new Decimal(settings.minimumBalance);
  const warningThreshold = new Decimal(settings.warningThreshold);

  const alertLimit = minimumBalance.plus(warningThreshold);

  if (currentBalance.lessThanOrEqualTo(alertLimit)) {
    await createAlertIfNeeded(
      "LOW_BALANCE",
      `Your current balance is ₹${currentBalance.toFixed(2)}. Your configured balance alert limit is ₹${alertLimit.toFixed(2)}.`
    );
  }
}

export async function evaluateFinancialAlerts() {
  await evaluateBudgetAlerts();
  await evaluateLowBalanceAlert();
}

export async function getAllAlerts() {
  return Alert.findAll({
    order: [["createdAt", "DESC"]]
  });
}

export async function markAlertAsRead(id: number) {
  const alert = await Alert.findByPk(id);

  if (!alert) {
    throw new Error("Alert not found");
  }

  await alert.update({ isRead: true });

  return alert;
}