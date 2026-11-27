
import { useEffect, useRef } from "react";
import type { ChatMessage as ChatMessageType } from "../services/chatService";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

interface ChatWindowProps {
  messages: ChatMessageType[];
  onSend: (message: string) => void;
  loading: boolean;
}

export default function ChatWindow({
  messages,
  onSend,
  loading
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="text-center mt-24">
            <h2 className="text-2xl font-semibold">
              Personal Finance Assistant
            </h2>
            <p className="text-gray-500 mt-2">
              Ask me about your income, expenses, budgets and balance.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            role={message.role}
            content={message.content}
          />
        ))}

        {loading && (
          <p className="text-sm text-gray-500 animate-pulse">
            Finance Assistant is thinking...
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={onSend} disabled={loading} />
    </div>
  );
}
