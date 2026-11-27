
import { Request, Response } from "express";
import { getBalanceSummary } from "../services/balanceService.js";

export async function fetchBalance(req: Request, res: Response) {
  try {
    const summary = await getBalanceSummary();

    res.status(200).json({
      message: "Balance retrieved successfully",
      data: summary
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error
        ? error.message
        : "Unable to calculate balance"
    });
  }
}
