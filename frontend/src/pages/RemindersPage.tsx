import { useMessages } from "../hooks/useMessages";
import { MessageCard } from "../components/MessageCard";

export function RemindersPage() {
  const reminders = useMessages({ isReminder: true, limit: 50 });

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">⏰ Lembretes</h1>
        <p className="text-sm text-gray-500 mt-1">
          Use <code className="bg-gray-100 px-1 rounded">!lembrete 10min Texto</code>,{" "}
          <code className="bg-gray-100 px-1 rounded">!lembrete 14:30 Texto</code> ou{" "}
          <code className="bg-gray-100 px-1 rounded">!lembrete amanhã 09:00 Texto</code>
        </p>
      </div>

      {reminders.isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : reminders.data?.data.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
            <span className="text-xl">⏰</span>
          </div>
          <p className="mt-3 text-sm">Nenhum lembrete ainda</p>
          <p className="text-xs mt-1">
            Envie <strong>!lembrete 30min Reunião</strong> para criar um
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.data?.data.map((msg) => (
            <MessageCard key={msg.id} message={msg} />
          ))}
        </div>
      )}
    </div>
  );
}
