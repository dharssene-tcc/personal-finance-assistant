
import { Op } from "sequelize";
import Decimal from "decimal.js";
import { Category, Transaction } from "../models/index.js";

interface SummaryFilters {
  startDate: string;
  endDate: string;
  type?: "CREDIT" | "DEBIT";
  categoryId?: number;
}

export async function getTransactionSummary(filters: SummaryFilters) {
  // Include the entire end date in the date range.
  const start = new Date(`${filters.startDate}T00:00:00`);
  const endExclusive = new Date(`${filters.endDate}T00:00:00`);

  endExclusive.setDate(endExclusive.getDate() + 1);

  const transactions = await Transaction.findAll({
    where: {
      transactionDate: {
        [Op.gte]: start,
        [Op.lt]: endExclusive
      },
      ...(filters.type && { type: filters.type }),
      ...(filters.categoryId && { categoryId: filters.categoryId })
    },
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ],
    order: [["transactionDate", "DESC"]]
  });

  let totalIncome = new Decimal(0);
  let totalExpenses = new Decimal(0);

  const categorySummary: Record<
    string,
    {
      category: string;
      type: string;
      total: Decimal;
      count: number;
    }
  > = {};

  for (const transaction of transactions) {
    const amount = new Decimal(transaction.amount);

    if (transaction.type === "CREDIT") {
      totalIncome = totalIncome.plus(amount);
    } else {
      totalExpenses = totalExpenses.plus(amount);
    }

    const categoryName = transaction.Category?.name ?? "Unknown";
    const key = `${categoryName}-${transaction.type}`;

    if (!categorySummary[key]) {
      categorySummary[key] = {
        category: categoryName,
        type: transaction.type,
        total: new Decimal(0),
        count: 0
      };
    }

    categorySummary[key].total =
      categorySummary[key].total.plus(amount);

    categorySummary[key].count++;
  }

  return {
    startDate: filters.startDate,
    endDate: filters.endDate,
    totalIncome: totalIncome.toFixed(2),
    totalExpenses: totalExpenses.toFixed(2),
    netAmount: totalIncome.minus(totalExpenses).toFixed(2),
    transactionCount: transactions.length,

    categorySummary: Object.values(categorySummary).map(item => ({
      category: item.category,
      type: item.type,
      total: item.total.toFixed(2),
      count: item.count
    })),

    transactions
  };
}
