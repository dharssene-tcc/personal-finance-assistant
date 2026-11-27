
import Decimal from "decimal.js";
import { Transaction, AppSettings } from "../models/index.js";

export async function getBalanceSummary() {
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

  const openingBalance = new Decimal(settings.openingBalance);

  const currentBalance = openingBalance
    .plus(totalIncome)
    .minus(totalExpenses);

  return {
    openingBalance: openingBalance.toFixed(2),
    totalIncome: totalIncome.toFixed(2),
    totalExpenses: totalExpenses.toFixed(2),
    currentBalance: currentBalance.toFixed(2),
    currency: settings.currency
  };
}
