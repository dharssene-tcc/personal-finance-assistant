
import { Router } from "express";

import {
  chatWithAI,
  testToolCalling
} from "../controllers/aiController.js";

const router = Router();

router.post("/chat", chatWithAI);
router.post("/tools/test", testToolCalling);

export default router;
