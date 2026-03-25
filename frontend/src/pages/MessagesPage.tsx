import { useState } from "react";
import { Search, Send } from "lucide-react";
import { useMessages, useTags } from "../hooks/useMessages";
import { MessageCard } from "../components/MessageCard";
import { SendMessageModal } from "../components/SendMessageModal";
import type { MessagesQuery } from "../types";

export function MessagesPage() {
  const [query, setQuery] = useState<MessagesQuery>({ page: 1, limit: 20 });
  const [search, setSearch] = useState("");
  const [showSend, setShowSend] = useState(false);
  const messages = useMessages(query);
  const tags = useTags();

  const applySearch = () => {
    setQuery((q) => ({ ...q, search: search || undefined, page: 1 }));
  };

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Mensagens</h1>
        <button
          onClick={() => setShowSend(true)}
          className="flex items-center gap-2 bg-wa-green hover:bg-wa-teal text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Send size={15} />
          Enviar mensagem
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-5 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar mensagens..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applySearch()}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-wa-green/30 focus:border-wa-green"
            />
          </div>
          <button
            onClick={applySearch}
            className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Buscar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Type filters */}
          {[
            { label: "Todas", filter: {} },
            { label: "📝 Notas", filter: { isNote: true } },
            { label: "⏰ Lembretes", filter: { isReminder: true } },
          ].map(({ label, filter }) => (
            <button
              key={label}
              onClick={() =>
                setQuery({ page: 1, limit: 20, search: query.search, ...filter })
              }
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
                JSON.stringify(filter) ===
                JSON.stringify({ isNote: query.isNote, isReminder: query.isReminder })
                  ? "bg-wa-green text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}

          {/* Tag filters */}
          {tags.data?.slice(0, 8).map((tag) => (
            <button
              key={tag}
              onClick={() =>
                setQuery((q) => ({ ...q, tag: q.tag === tag ? undefined : tag, page: 1 }))
              }
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
                query.tag === tag
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Message list */}
      {messages.isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : messages.data?.data.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <MessageIcon />
          <p className="mt-3 text-sm">Nenhuma mensagem encontrada</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.data?.data.map((msg) => (
            <MessageCard key={msg.id} message={msg} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {messages.data && messages.data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            disabled={query.page === 1}
            onClick={() => setQuery((q) => ({ ...q, page: (q.page ?? 1) - 1 }))}
            className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-500">
            {query.page} / {messages.data.meta.totalPages}
          </span>
          <button
            disabled={query.page === messages.data.meta.totalPages}
            onClick={() => setQuery((q) => ({ ...q, page: (q.page ?? 1) + 1 }))}
            className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            Próxima
          </button>
        </div>
      )}

      {showSend && <SendMessageModal onClose={() => setShowSend(false)} />}
    </div>
  );
}

function MessageIcon() {
  return (
    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
      <span className="text-xl">💬</span>
    </div>
  );
}
