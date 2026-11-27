
import { z } from "zod";

// Zod schema for validating AI responses
export const aiResponseSchema = z.object({
  intent: z.enum([
    "CREATE_TRANSACTION",
    "UPDATE_TRANSACTION",
    "DELETE_TRANSACTION",
    "GET_BALANCE",
    "GET_SUMMARY",
    "MANAGE_BUDGET",
    "CHECK_AFFORDABILITY",
    "GET_ALERTS",
    "GENERAL_QUESTION",
    "CLARIFICATION"
  ]),

  transaction: z.object({
    type: z.enum(["CREDIT", "DEBIT"]).nullable(),
    amount: z.string().nullable(),
    description: z.string().nullable(),
    category: z.string().nullable(),
    date: z.string().nullable()
  }).nullable(),

  needsClarification: z.boolean(),

  clarificationQuestion: z.string().nullable()
});

// TypeScript type inferred from Zod
export type AIResponse = z.infer<typeof aiResponseSchema>;

// JSON Schema for OpenRouter structured output
export const aiResponseJsonSchema = {
  type: "object",
  properties: {
    intent: {
      type: "string",
      enum: [
        "CREATE_TRANSACTION",
        "UPDATE_TRANSACTION",
        "DELETE_TRANSACTION",
        "GET_BALANCE",
        "GET_SUMMARY",
        "MANAGE_BUDGET",
        "CHECK_AFFORDABILITY",
        "GET_ALERTS",
        "GENERAL_QUESTION",
        "CLARIFICATION"
      ]
    },

    transaction: {
      type: ["object", "null"],
      properties: {
        type: {
          type: ["string", "null"],
          enum: ["CREDIT", "DEBIT", null]
        },
        amount: {
          type: ["string", "null"]
        },
        description: {
          type: ["string", "null"]
        },
        category: {
          type: ["string", "null"]
        },
        date: {
          type: ["string", "null"]
        }
      },
      required: [
        "type",
        "amount",
        "description",
        "category",
        "date"
      ],
      additionalProperties: false
    },

    needsClarification: {
      type: "boolean"
    },

    clarificationQuestion: {
      type: ["string", "null"]
    }
  },

  required: [
    "intent",
    "transaction",
    "needsClarification",
    "clarificationQuestion"
  ],

  additionalProperties: false
} as const;
