
import { Category } from "../models/index.js";

const categories = [
  // Income categories
  { name: "Salary", type: "CREDIT" },
  { name: "Business", type: "CREDIT" },
  { name: "Investments", type: "CREDIT" },
  { name: "Interest", type: "CREDIT" },
  { name: "Refunds", type: "CREDIT" },
  { name: "Gifts", type: "CREDIT" },
  { name: "Others", type: "CREDIT" },

  // Expense categories
  { name: "Food", type: "DEBIT" },
  { name: "Transport", type: "DEBIT" },
  { name: "Shopping", type: "DEBIT" },
  { name: "Bills", type: "DEBIT" },
  { name: "Healthcare", type: "DEBIT" },
  { name: "Lifestyle", type: "DEBIT" },
  { name: "Others", type: "DEBIT" }
] as const;

async function seedCategories() {
  for (const category of categories) {
    await Category.findOrCreate({
      where: {
        name: category.name,
        type: category.type
      },
      defaults: category
    });
  }

  console.log("Default categories seeded successfully");
}

export default seedCategories;
