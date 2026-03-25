import { useState } from "react";
import { useTags, useMessages } from "../hooks/useMessages";
import { MessageCard } from "../components/MessageCard";
import { Hash } from "lucide-react";

export function TagsPage() {
  const tags = useTags();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const messages = useMessages(
    selectedTag ? { tag: selectedTag, limit: 50 } : {}
  );

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        <Hash className="inline mr-1 mb-0.5" size={22} />
        Tags
      </h1>

      {/* Tag cloud */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6">
        {tags.isLoading ? (
          <div className="flex gap-2 flex-wrap">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-8 w-20 bg-gray-100 rounded-full animate-pulse" />
            ))}
          </div>
        ) : tags.data?.length === 0 ? (
          <p className="text-sm text-gray-400">
            Nenhuma tag ainda. Adicione <strong>#minhaTag</strong> nas mensagens.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.data?.map((tag) => (
              <button
                key={tag}
                onClick={() =>
                  setSelectedTag(selectedTag === tag ? null : tag)
                }
                className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full font-medium transition-all ${
                  selectedTag === tag
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Hash size={12} />
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filtered messages */}
      {selectedTag && (
        <>
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            Mensagens com <span className="text-wa-teal">#{selectedTag}</span>
          </h2>
          {messages.isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {messages.data?.data.map((msg) => (
                <MessageCard key={msg.id} message={msg} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
