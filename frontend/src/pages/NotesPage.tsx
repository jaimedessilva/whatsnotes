import { useMessages } from "../hooks/useMessages";
import { MessageCard } from "../components/MessageCard";

export function NotesPage() {
  const notes = useMessages({ isNote: true, limit: 50 });

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">📝 Notas</h1>
        <p className="text-sm text-gray-500 mt-1">
          Mensagens salvas com <code className="bg-gray-100 px-1 rounded">!nota</code> ou começando com 📝
        </p>
      </div>

      {notes.isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : notes.data?.data.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto">
            <span className="text-xl">📝</span>
          </div>
          <p className="mt-3 text-sm">Nenhuma nota ainda</p>
          <p className="text-xs mt-1">Envie uma mensagem começando com <strong>!nota</strong></p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.data?.data.map((msg) => (
            <MessageCard key={msg.id} message={msg} />
          ))}
        </div>
      )}
    </div>
  );
}
