import { useState } from "react";
import { X, Send } from "lucide-react";
import { useSendMessage } from "../hooks/useMessages";
import toast from "react-hot-toast";

interface SendMessageModalProps {
  onClose: () => void;
  defaultPhone?: string;
}

export function SendMessageModal({ onClose, defaultPhone = "" }: SendMessageModalProps) {
  const [phone, setPhone] = useState(defaultPhone);
  const [body, setBody] = useState("");
  const send = useSendMessage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !body.trim()) return;

    try {
      await send.mutateAsync({ phoneNumber: phone.replace(/\D/g, ""), body });
      toast.success("Mensagem enviada!");
      onClose();
    } catch {
      toast.error("Erro ao enviar mensagem. WhatsApp conectado?");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-lg font-semibold text-gray-900 mb-5">
          Enviar Mensagem
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Número (com DDD)
            </label>
            <input
              type="text"
              placeholder="55119XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wa-green/30 focus:border-wa-green transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mensagem
            </label>
            <textarea
              placeholder="Digite a mensagem..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-wa-green/30 focus:border-wa-green transition-all resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              Use <code className="bg-gray-100 px-1 rounded">!nota</code> para salvar como nota ou{" "}
              <code className="bg-gray-100 px-1 rounded">!lembrete 10min Texto</code> para agendar
            </p>
          </div>

          <button
            type="submit"
            disabled={send.isPending || !phone || !body}
            className="w-full flex items-center justify-center gap-2 bg-wa-green hover:bg-wa-teal disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            <Send size={16} />
            {send.isPending ? "Enviando..." : "Enviar"}
          </button>
        </form>
      </div>
    </div>
  );
}
