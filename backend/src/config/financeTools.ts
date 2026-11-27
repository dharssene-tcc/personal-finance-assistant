
import type { ChatCompletionTool } from "openai/resources/chat/completions";

const financeTools = [
  {
    type: "function",
    function: {
      name: "create_transaction",
      description: "Record a new income or expense transaction.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["CREDIT", "DEBIT"]
          },
          amount: {
            type: "string",
            description: "Positive transaction amount."
          },
          description: {
            type: "string"
          },
          category: {
            type: "string",
            description: "Transaction category."
          },
          date: {
            type: ["string", "null"],
            description: "Transaction date in YYYY-MM-DD format, or null if unknown."
          }
        },
        required: ["type", "amount", "description", "category", "date"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "update_transaction",
      description: "Update an existing transaction. Use only when the transaction is identifiable.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          id: { type: "integer" },
          amount: { type: ["string", "null"] },
          description: { type: ["string", "null"] },
          category: { type: ["string", "null"] },
          date: { type: ["string", "null"] }
        },
        required: ["id", "amount", "description", "category", "date"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "delete_transaction",
      description: "Request deletion of an existing transaction. Never execute without explicit user confirmation.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          id: { type: "integer" }
        },
        required: ["id"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_balance",
      description: "Retrieve the user's actual current account balance.",
      strict: true,
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_transaction_summary",
      description: "Retrieve income and expense summaries for a date range.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          startDate: { type: "string" },
          endDate: { type: "string" },
          type: {
            type: ["string", "null"],
            enum: ["CREDIT", "DEBIT", null]
          },
          categoryId: { type: ["integer", "null"] }
        },
        required: ["startDate", "endDate", "type", "categoryId"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "check_affordability",
      description: "Check whether the user can afford a proposed expense. This must never create a transaction.",
      strict: true,
      parameters: {
        type: "object",
        properties: {
          amount: {
            type: "string",
            description: "Proposed expense amount."
          }
        },
        required: ["amount"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_budgets",
      description: "Retrieve the user's existing budgets and their spending status.",
      strict: true,
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_alerts",
      description: "Retrieve the user's financial alerts.",
      strict: true,
      parameters: {
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false
      }
    }
  },
  {
  type: "function",
  function: {
    name: "create_budget",
    description: "Create a new weekly or monthly expense budget for a category.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        category: {
          type: "string",
          description: "Expense category name, such as Food or Transport."
        },
        amount: {
          type: "string",
          description: "Positive budget limit."
        },
        period: {
          type: "string",
          enum: ["WEEKLY", "MONTHLY"]
        },
        startDate: {
          type: "string",
          description: "Budget start date in YYYY-MM-DD format."
        },
        endDate: {
          type: "string",
          description: "Budget end date in YYYY-MM-DD format."
        }
      },
      required: ["category", "amount", "period", "startDate", "endDate"],
      additionalProperties: false
    }
  }
},
{
  type: "function",
  function: {
    name: "update_budget",
    description: "Update an existing budget. Use its exact budget ID.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        id: {
          type: "integer",
          description: "ID of the existing budget."
        },
        amount: {
          type: ["string", "null"],
          description: "New budget amount, or null to keep unchanged."
        },
        period: {
          type: ["string", "null"],
          enum: ["WEEKLY", "MONTHLY", null]
        },
        startDate: {
          type: ["string", "null"],
          description: "New start date in YYYY-MM-DD format, or null."
        },
        endDate: {
          type: ["string", "null"],
          description: "New end date in YYYY-MM-DD format, or null."
        }
      },
      required: ["id", "amount", "period", "startDate", "endDate"],
      additionalProperties: false
    }
  }
},

{
  type: "function",
  function: {
    name: "delete_budget",
    description: "Delete an existing budget only after explicit user confirmation.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        id: { type: "integer" }
      },
      required: ["id"],
      additionalProperties: false
    }
  }
}
] satisfies ChatCompletionTool[];

export default financeTools;
