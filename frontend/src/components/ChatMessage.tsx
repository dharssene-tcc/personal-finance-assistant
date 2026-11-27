
interface ChatMessageProps {
  role: "USER" | "ASSISTANT";
  content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "USER";

  return (
    <div className={`flex mb-5 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 text-gray-900"
        }`}
      >
        <p className="text-xs font-semibold mb-1">
          {isUser ? "You" : "Finance Assistant"}
        </p>

        <p className="whitespace-pre-wrap text-sm leading-6">
          {content}
        </p>
      </div>
    </div>
  );
}
