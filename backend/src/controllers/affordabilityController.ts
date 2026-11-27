import { Request, Response } from "express";
import { checkAffordability } from "../services/affordabilityService.js";

export async function checkSpendingAffordability(
  req: Request,
  res: Response
) {
  try {
    const { amount } = req.body;

    if (typeof amount !== "string" && typeof amount !== "number") {
      res.status(400).json({
        message: "Amount is required"
      });
      return;
    }

    const result = await checkAffordability(String(amount));

    res.json(result);
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Unable to check affordability"
    });
  }
}