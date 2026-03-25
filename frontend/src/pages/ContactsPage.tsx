import { useState } from "react";
import { useContacts } from "../hooks/useContacts";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MessageSquare } from "lucide-react";
import { SendMessageModal } from "../components/SendMessageModal";

export function ContactsPage() {
  const contacts = useContacts();
  const [sendTo, setSendTo] = useState<string | null>(null);

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Contatos</h1>

      {contacts.isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : contacts.data?.length === 0 ? (
        <p className="text-center text-gray-400 py-16 text-sm">
          Nenhum contato ainda. Aguarde mensagens chegarem via WhatsApp.
        </p>
      ) : (
        <div className="space-y-2">
          {contacts.data?.map((contact) => {
            const name =
              contact.name ?? contact.pushName ?? contact.phoneNumber;
            const lastMsg = contact.messages?.[0];

            return (
              <div
                key={contact.id}
                className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-wa-green/10 text-wa-teal rounded-full flex items-center justify-center font-semibold text-sm">
                    {name[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{name}</p>
                    <p className="text-xs text-gray-400">
                      +{contact.phoneNumber} ·{" "}
                      {contact._count?.messages ?? 0} mensagens
                      {lastMsg && (
                        <>
                          {" "}
                          · última{" "}
                          {formatDistanceToNow(new Date(lastMsg.timestamp), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSendTo(contact.phoneNumber)}
                  className="flex items-center gap-1.5 text-xs text-wa-teal hover:text-wa-dark font-medium px-3 py-1.5 rounded-lg border border-wa-green/30 hover:bg-wa-green/5 transition-all"
                >
                  <MessageSquare size={13} />
                  Enviar
                </button>
              </div>
            );
          })}
        </div>
      )}

      {sendTo && (
        <SendMessageModal
          defaultPhone={sendTo}
          onClose={() => setSendTo(null)}
        />
      )}
    </div>
  );
}
