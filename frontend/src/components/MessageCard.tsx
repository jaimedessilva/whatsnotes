import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Tag, Bell, FileText, Trash2, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import type { Message } from "../types";
import { useDeleteMessage } from "../hooks/useMessages";
import toast from "react-hot-toast";

interface MessageCardProps {
  message: Message;
  onClick?: () => void;
}

export function MessageCard({ message, onClick }: MessageCardProps) {
  const deleteMsg = useDeleteMessage();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Excluir esta mensagem?")) return;
    await deleteMsg.mutateAsync(message.id);
    toast.success("Mensagem excluída");
  };

  const contactName =
    message.contact.name ??
    message.contact.pushName ??
    message.contact.phoneNumber;

  const isOutbound = message.direction === "OUTBOUND";

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white rounded-xl border transition-all cursor-pointer hover:shadow-md hover:-translate-y-0.5 ${
        message.isNote
          ? "border-amber-200 bg-amber-50/40"
          : message.isReminder
          ? "border-blue-200 bg-blue-50/40"
          : "border-gray-100"
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                isOutbound ? "bg-wa-green text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {contactName[0]?.toUpperCase() ?? "?"}
            </div>
            <span className="text-sm font-medium text-gray-700 truncate">
              {contactName}
            </span>
            {isOutbound ? (
              <ArrowUpRight size={13} className="text-wa-green flex-shrink-0" />
            ) : (
              <ArrowDownLeft size={13} className="text-gray-400 flex-shrink-0" />
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {message.isNote && (
              <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                <FileText size={11} /> Nota
              </span>
            )}
            {message.isReminder && (
              <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                <Bell size={11} /> Lembrete
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <p className="text-sm text-gray-800 leading-relaxed line-clamp-3">
          {message.body}
        </p>

        {/* Tags */}
        {message.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {message.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
              >
                <Tag size={10} />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(message.timestamp), {
              addSuffix: true,
              locale: ptBR,
            })}
          </span>
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all p-1 rounded"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
