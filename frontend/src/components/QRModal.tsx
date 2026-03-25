import { X } from "lucide-react";

interface QRModalProps {
  qr: string;
  onClose: () => void;
}

export function QRModal({ qr, onClose }: QRModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-wa-green rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">📱</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Conectar WhatsApp</h2>
          <p className="text-sm text-gray-500 mt-1">
            Abra o WhatsApp no celular e escaneie o código
          </p>
        </div>
        <div className="flex justify-center">
          <img
            src={qr}
            alt="QR Code WhatsApp"
            className="w-56 h-56 rounded-xl border border-gray-100 shadow-sm"
          />
        </div>
        <p className="text-xs text-center text-gray-400 mt-4">
          WhatsApp → ⋮ → Aparelhos conectados → Conectar aparelho
        </p>
      </div>
    </div>
  );
}
