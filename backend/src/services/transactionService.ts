import { Op } from "sequelize";
import { Category, Transaction } from "../models/index.js";
import { evaluateFinancialAlerts } from "./alertService.js";

export interface CreateTransactionInput {
  categoryId: number;
  description: string;
  amount: string;
  type: "CREDIT" | "DEBIT";
  transactionDate: Date;
}

export type UpdateTransactionInput = Partial<CreateTransactionInput>;

function validateAmount(amount: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    throw new Error("Amount must be greater than zero and have at most two decimal places");
  }
}

async function validateCategory(categoryId: number, type: "CREDIT" | "DEBIT") {
  const category = await Category.findByPk(categoryId);

  if (!category) {
    throw new Error("Category not found");
  }

  if (category.type !== type) {
    throw new Error("Transaction type does not match category type");
  }
}

export async function createTransaction(data: CreateTransactionInput) {
  validateAmount(data.amount);
  await validateCategory(data.categoryId, data.type);

  const transaction = await Transaction.create(data);

  await evaluateFinancialAlerts();

  return transaction;
}

export async function getAllTransactions() {
  return Transaction.findAll({
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ],
    order: [["transactionDate", "DESC"]]
  });
}

export async function getTransactionById(id: number) {
  const transaction = await Transaction.findByPk(id, {
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ]
  });

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  return transaction;
}

export async function updateTransaction(
  id: number,
  data: UpdateTransactionInput
) {
  const transaction = await Transaction.findByPk(id);

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  const updatedData = {
    categoryId: data.categoryId ?? transaction.categoryId,
    description: data.description ?? transaction.description,
    amount: data.amount ?? transaction.amount,
    type: data.type ?? transaction.type,
    transactionDate: data.transactionDate ?? transaction.transactionDate
  };

  validateAmount(String(updatedData.amount));

  await validateCategory(
    updatedData.categoryId,
    updatedData.type
  );

  await transaction.update(updatedData);

  await evaluateFinancialAlerts();

  return transaction;
}

export async function deleteTransaction(id: number) {
  const transaction = await Transaction.findByPk(id);

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  await transaction.destroy();

  await evaluateFinancialAlerts();

  return {
    message: "Transaction deleted successfully"
  };
}

export async function searchTransactions(search: string) {
  return Transaction.findAll({
    where: {
      description: {
        [Op.like]: `%${search}%`
      }
    },
    include: [
      {
        model: Category,
        attributes: ["name", "type"]
      }
    ],
    order: [["transactionDate", "DESC"]]
  });
}