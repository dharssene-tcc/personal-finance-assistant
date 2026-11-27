
import { Request, Response } from "express";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

import { ChatConversation, ChatMessage } from "../models/index.js";
import openrouter from "../config/openrouter.js";
import financeAssistantPrompt from "../prompts/financeAssistantPrompt.js";
import financeTools from "../config/financeTools.js";
import { executeFinanceTool } from "../services/aiToolExecutor.js";

function getCurrentDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function getSystemPrompt(): string {
  return `${financeAssistantPrompt}

CURRENT DATE: ${getCurrentDate()}

Use this date as the reference for interpreting today, yesterday,
tomorrow, and other relative dates.`;
}

export async function chatWithAI(req: Request, res: Response) {
  try {
    const { message, conversationId } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message"
      });
    }

    let conversation;

    // Find an existing conversation or create a new one.
    if (conversationId !== undefined && conversationId !== null) {
      const id = Number(conversationId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid conversation ID"
        });
      }

      conversation = await ChatConversation.findByPk(id);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found"
        });
      }
    } else {
      conversation = await ChatConversation.create({
        title: message.trim().slice(0, 60)
      });
    }

    // Retrieve the previous 20 messages.
    const previousMessages = await ChatMessage.findAll({
      where: {
        conversationId: conversation.id
      },
      order: [["createdAt", "DESC"]],
      limit: 20
    });

    previousMessages.reverse();

    // Save the current user message.
    await ChatMessage.create({
      conversationId: conversation.id,
      role: "USER",
      content: message.trim()
    });

    const messages: ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: getSystemPrompt()
      },

      ...previousMessages.map((item) => ({
        role: item.role.toLowerCase() as "user" | "assistant",
        content: item.content
      })),

      {
        role: "user",
        content: message.trim()
      }
    ];

    // Allow the AI to request tools and receive their results.
    const maxToolRounds = 5;

    for (let round = 0; round < maxToolRounds; round++) {
      const response = await openrouter.chat.completions.create({
        model: process.env.OPENROUTER_MODEL as string,
        messages,
        tools: financeTools,
        tool_choice: "auto"
      });

      const assistantMessage = response.choices[0]?.message;

      if (!assistantMessage) {
        throw new Error("AI returned an empty response");
      }

      // No more tool calls: save and return the final answer.
      if (!assistantMessage.tool_calls?.length) {
        const reply = assistantMessage.content ?? "";

        await ChatMessage.create({
          conversationId: conversation.id,
          role: "ASSISTANT",
          content: reply
        });

        return res.status(200).json({
          success: true,
          conversationId: conversation.id,
          reply
        });
      }

      // Add the AI's tool requests to the conversation.
      messages.push(assistantMessage);

      // Execute each requested backend tool.
      for (const toolCall of assistantMessage.tool_calls) {
        if (toolCall.type !== "function") {
          continue;
        }

        let toolResult: unknown;

        try {
          toolResult = await executeFinanceTool(
            toolCall.function.name,
            toolCall.function.arguments
          );
        } catch (error) {
          console.error("Tool execution failed:", error);

          toolResult = {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : "Tool execution failed"
          };
        }

        // Send the actual backend result back to the AI.
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult)
        });
      }
    }

    const reply = "I couldn't complete that request. Please try again.";

    await ChatMessage.create({
      conversationId: conversation.id,
      role: "ASSISTANT",
      content: reply
    });

    return res.status(200).json({
      success: true,
      conversationId: conversation.id,
      reply
    });

  } catch (error) {
    console.error("AI chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your message"
    });
  }
}

// Temporary endpoint for testing tool selection only.
export async function testToolCalling(req: Request, res: Response) {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message"
      });
    }

    const response = await openrouter.chat.completions.create({
      model: process.env.OPENROUTER_MODEL as string,
      messages: [
        {
          role: "system",
          content: getSystemPrompt()
        },
        {
          role: "user",
          content: message.trim()
        }
      ],
      tools: financeTools,
      tool_choice: "auto"
    });

    const assistantMessage = response.choices[0]?.message;

    if (!assistantMessage) {
      throw new Error("AI returned an empty response");
    }

    return res.status(200).json({
      success: true,
      reply: assistantMessage.content,
      toolCalls: assistantMessage.tool_calls ?? []
    });

  } catch (error) {
    console.error("Tool calling error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process tool calling request"
    });
  }
}
