import { useMessages } from "../hooks/useMessages";
import { useContacts } from "../hooks/useContacts";
import { MessageSquare, Users, FileText, Bell } from "lucide-react";
import { MessageCard } from "../components/MessageCard";

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center mb-3`}>
        <Icon size={18} className="text-white" />
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

export function DashboardPage() {
  const allMessages = useMessages({ limit: 5 });
  const notes = useMessages({ isNote: true, limit: 1 });
  const reminders = useMessages({ isReminder: true, limit: 1 });
  const contacts = useContacts();

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={MessageSquare}
          label="Total de mensagens"
          value={allMessages.data?.meta.total ?? "—"}
          color="bg-wa-green"
        />
        <StatCard
          icon={FileText}
          label="Notas salvas"
          value={notes.data?.meta.total ?? "—"}
          color="bg-amber-400"
        />
        <StatCard
          icon={Bell}
          label="Lembretes"
          value={reminders.data?.meta.total ?? "—"}
          color="bg-blue-400"
        />
        <StatCard
          icon={Users}
          label="Contatos"
          value={contacts.data?.length ?? "—"}
          color="bg-purple-400"
        />
      </div>

      <h2 className="text-base font-semibold text-gray-700 mb-4">
        Mensagens recentes
      </h2>

      {allMessages.isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {allMessages.data?.data.map((msg) => (
            <MessageCard key={msg.id} message={msg} />
          ))}
        </div>
      )}
    </div>
  );
}
