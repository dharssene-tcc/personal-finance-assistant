import { Request, Response } from "express";
import openrouter from "../config/openrouter.js";
import financeAssistantPrompt from "../prompts/financeAssistantPrompt.js";

export async function testAI(req: Request, res: Response) {
  try {
    const response = await openrouter.chat.completions.create({
      model: process.env.OPENROUTER_MODEL as string,
      messages: [
        {
          role: "system",
          content: financeAssistantPrompt
        },
        {
          role: "user",
          content: "What can you help me with?"
        }
      ]
    });

    res.json({
      success: true,
      reply: response.choices[0]?.message?.content
    });

  } catch (error) {
    console.error("OpenRouter error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to communicate with OpenRouter"
    });
  }
}