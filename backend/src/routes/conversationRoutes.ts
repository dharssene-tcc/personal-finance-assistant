import { Router } from "express";
import {
  getAllConversations,
  getConversationMessages,
  deleteConversation
} from "../controllers/conversationController.js";

const router = Router();

router.get("/", getAllConversations);
router.get("/:id", getConversationMessages);
router.delete("/:id", deleteConversation);

export default router;