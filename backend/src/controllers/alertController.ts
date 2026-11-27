import { Request, Response } from "express";
import {
  getAllAlerts,
  markAlertAsRead
} from "../services/alertService.js";

export async function fetchAlerts(req: Request, res: Response) {
  try {
    const alerts = await getAllAlerts();
    res.json(alerts);
  } catch {
    res.status(500).json({
      message: "Unable to retrieve alerts"
    });
  }
}

export async function editAlertReadStatus(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ message: "Invalid alert ID" });
      return;
    }

    const alert = await markAlertAsRead(id);
    res.json(alert);
  } catch (error) {
    res.status(404).json({
      message: error instanceof Error
        ? error.message
        : "Unable to update alert"
    });
  }
}