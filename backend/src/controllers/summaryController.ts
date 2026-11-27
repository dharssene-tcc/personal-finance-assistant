
import { Request, Response } from "express";
import { getTransactionSummary } from "../services/summaryService.js";

export async function fetchTransactionSummary(
  req: Request,
  res: Response
) {
  try {
    const { startDate, endDate, type, categoryId } = req.query;

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      !Number.isFinite(Date.parse(`${startDate}T00:00:00Z`)) ||
      !Number.isFinite(Date.parse(`${endDate}T00:00:00Z`))
    ) {
      res.status(400).json({
        message: "Valid startDate and endDate are required (YYYY-MM-DD)"
      });
      return;
    }

    if (startDate > endDate) {
      res.status(400).json({
        message: "startDate cannot be after endDate"
      });
      return;
    }

    if (type !== undefined && type !== "CREDIT" && type !== "DEBIT") {
      res.status(400).json({
        message: "Type must be CREDIT or DEBIT"
      });
      return;
    }

    let parsedCategoryId: number | undefined;

    if (categoryId !== undefined) {
      parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        res.status(400).json({
          message: "Invalid categoryId"
        });
        return;
      }
    }

    const summary = await getTransactionSummary({
      startDate,
      endDate,
      type: type as "CREDIT" | "DEBIT" | undefined,
      categoryId: parsedCategoryId
    });

    res.status(200).json({
      message: "Transaction summary retrieved successfully",
      data: summary
    });
  } catch (error) {
    res.status(500).json({
      message: error instanceof Error
        ? error.message
        : "Unable to retrieve transaction summary"
    });
  }
}
