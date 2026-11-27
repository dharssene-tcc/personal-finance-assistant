
import { Request, Response } from "express";
import { ChatConversation, ChatMessage } from "../models/index.js";

export async function getAllConversations(req: Request, res: Response) {
  try {
    const conversations = await ChatConversation.findAll({
      order: [["updatedAt", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve conversations"
    });
  }
}

export async function getConversationMessages(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await ChatConversation.findByPk(id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const messages = await ChatMessage.findAll({
      where: {
        conversationId: id
      },
      order: [["createdAt", "ASC"]]
    });

    return res.status(200).json({
      success: true,
      conversation,
      messages
    });
  } catch (error) {
    console.error("Get conversation messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve conversation messages"
    });
  }
}


export async function deleteConversation(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await ChatConversation.findByPk(id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    await ChatMessage.destroy({
      where: { conversationId: id }
    });

    await conversation.destroy();

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully"
    });
  } catch (error) {
    console.error("Delete conversation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete conversation"
    });
  }
}