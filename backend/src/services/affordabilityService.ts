import Decimal from "decimal.js";
import { AppSettings, Transaction } from "../models/index.js";

export async function checkAffordability(amount: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
    throw new Error("Enter a valid amount");
  }

  const proposedAmount = new Decimal(amount);

  if (!proposedAmount.greaterThan(0)) {
    throw new Error("Amount must be greater than zero");
  }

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
    const transactionAmount = new Decimal(transaction.amount);

    if (transaction.type === "CREDIT") {
      totalIncome = totalIncome.plus(transactionAmount);
    } else {
      totalExpenses = totalExpenses.plus(transactionAmount);
    }
  }

  const currentBalance = new Decimal(settings.openingBalance)
    .plus(totalIncome)
    .minus(totalExpenses);

  const minimumBalance = new Decimal(settings.minimumBalance);

  const balanceAfterSpending = currentBalance.minus(proposedAmount);

  const canSpend = balanceAfterSpending.greaterThanOrEqualTo(
    minimumBalance
  );

  return {
    proposedAmount: proposedAmount.toFixed(2),
    currentBalance: currentBalance.toFixed(2),
    minimumBalance: minimumBalance.toFixed(2),
    balanceAfterSpending: balanceAfterSpending.toFixed(2),
    canSpend,
    message: canSpend
      ? "You can afford this expense while maintaining your minimum balance."
      : "This expense would bring your balance below your minimum balance."
  };
}