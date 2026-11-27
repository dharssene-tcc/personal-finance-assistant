
import type { Conversation } from "../services/chatService";

interface ConversationSidebarProps {
  conversations: Conversation[];
  activeId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
}

export default function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete
}: ConversationSidebarProps) {
  return (
    <aside className="w-72 shrink-0 bg-gray-900 text-white flex flex-col h-full">
      <div className="p-4">
        <h1 className="text-xl font-bold mb-5">
          Finance Assistant
        </h1>

        <button
          onClick={onNew}
          className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg py-3"
        >
          + New Chat
        </button>
      </div>

      <div className="px-4 pb-2 text-xs uppercase text-gray-400">
        Recent conversations
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`flex items-center gap-2 mb-2 rounded-lg ${
              activeId === conversation.id
                ? "bg-gray-700"
                : "hover:bg-gray-800"
            }`}
          >
            <button
              onClick={() => onSelect(conversation.id)}
              className="flex-1 min-w-0 text-left px-3 py-3 text-sm truncate"
            >
              {conversation.title}
            </button>

            <button
              onClick={() => onDelete(conversation.id)}
              title="Delete conversation"
              className="px-3 py-2 text-gray-400 hover:text-red-400"
            >
              ×
            </button>
          </div>
        ))}

        {conversations.length === 0 && (
          <p className="text-gray-500 text-sm px-2">
            No conversations yet.
          </p>
        )}
      </div>
    </aside>
  );
}
