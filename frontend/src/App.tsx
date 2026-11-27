
import { useEffect, useState } from "react";
import ConversationSidebar from "./components/ConversationSidebar";
import ChatWindow from "./components/ChatWindow";

import {
  sendMessage,
  getConversations,
  getConversationMessages,
  deleteConversation
} from "./services/chatService";

import type {
  Conversation,
  ChatMessage
} from "./services/chatService";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadConversations() {
    try {
      const data = await getConversations();
      setConversations(data.conversations);
    } catch {
      setError("Unable to load conversations.");
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  async function handleSelectConversation(id: number) {
    try {
      setError("");
      setLoading(true);

      const data = await getConversationMessages(id);

      setActiveId(id);
      setMessages(data.messages);
    } catch {
      setError("Unable to load this conversation.");
    } finally {
      setLoading(false);
    }
  }

  function handleNewConversation() {
    setActiveId(null);
    setMessages([]);
    setError("");
  }

  async function handleSend(message: string) {
    const temporaryId = Date.now();

    const userMessage: ChatMessage = {
      id: temporaryId,
      conversationId: activeId ?? 0,
      role: "USER",
      content: message,
      createdAt: new Date().toISOString()
    };

    setMessages((previous) => [...previous, userMessage]);
    setLoading(true);
    setError("");

    try {
      const response = await sendMessage({
        message,
        ...(activeId !== null && { conversationId: activeId })
      });

      setActiveId(response.conversationId);

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        conversationId: response.conversationId,
        role: "ASSISTANT",
        content: response.reply,
        createdAt: new Date().toISOString()
      };

      setMessages((previous) => [...previous, assistantMessage]);

      await loadConversations();
    } catch {
      setError("Unable to send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteConversation(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await deleteConversation(id);

      setConversations((previous) =>
        previous.filter((conversation) => conversation.id !== id)
      );

      if (activeId === id) {
        handleNewConversation();
      }
    } catch {
      setError("Unable to delete this conversation.");
    }
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <ConversationSidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
      />

      <main className="flex flex-col flex-1 min-w-0">
        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 text-sm flex justify-between">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <ChatWindow
          messages={messages}
          onSend={handleSend}
          loading={loading}
        />
      </main>
    </div>
  );
}
