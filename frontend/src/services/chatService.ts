
import api from "./api";

export interface ChatResponse {
  success: boolean;
  conversationId: number;
  reply: string;
}

export interface ChatRequest {
  message: string;
  conversationId?: number;
}

export interface Conversation {
  id: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  conversationId: number;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

interface ConversationsResponse {
  success: boolean;
  conversations: Conversation[];
}

interface ConversationMessagesResponse {
  success: boolean;
  conversation: Conversation;
  messages: ChatMessage[];
}

export async function sendMessage(data: ChatRequest) {
  const response = await api.post<ChatResponse>("/ai/chat", data);
  return response.data;
}

export async function getConversations() {
  const response = await api.get<ConversationsResponse>("/ai/conversations");
  return response.data;
}

export async function getConversationMessages(id: number) {
  const response = await api.get<ConversationMessagesResponse>(
    `/ai/conversations/${id}`
  );
  return response.data;
}

export async function deleteConversation(id: number) {
  const response = await api.delete(`/ai/conversations/${id}`);
  return response.data;
}
