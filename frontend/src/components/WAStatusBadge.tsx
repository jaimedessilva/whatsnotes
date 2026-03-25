import type { WAStatus } from "../types";

const statusConfig: Record<
  WAStatus,
  { label: string; color: string; pulse: boolean }
> = {
  CONNECTED: { label: "Conectado", color: "bg-emerald-500", pulse: false },
  QR_READY: { label: "Aguardando QR", color: "bg-amber-400", pulse: true },
  AUTHENTICATING: { label: "Autenticando...", color: "bg-blue-400", pulse: true },
  DISCONNECTED: { label: "Desconectado", color: "bg-red-500", pulse: false },
};

export function WAStatusBadge({ status }: { status: WAStatus }) {
  const cfg = statusConfig[status];
  return (
    <span className="flex items-center gap-2 text-sm font-medium text-gray-600">
      <span className="relative flex h-2.5 w-2.5">
        {cfg.pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full ${cfg.color} opacity-75`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${cfg.color}`} />
      </span>
      {cfg.label}
    </span>
  );
}
