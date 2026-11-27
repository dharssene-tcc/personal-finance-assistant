
import { useState } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!message.trim() || disabled) return;

    onSend(message.trim());
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 p-4 border-t bg-white">
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask about your finances..."
        disabled={disabled}
        className="flex-1 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className="bg-blue-600 text-white px-6 rounded-xl disabled:opacity-50"
      >
        Send
      </button>
    </form>
  );
}
