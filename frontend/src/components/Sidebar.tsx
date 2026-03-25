import { NavLink } from "react-router-dom";
import {
  MessageSquare,
  Users,
  FileText,
  Bell,
  Hash,
  LayoutDashboard,
} from "lucide-react";
import { WAStatusBadge } from "./WAStatusBadge";
import type { WAStatus } from "../types";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/messages", icon: MessageSquare, label: "Mensagens" },
  { to: "/notes", icon: FileText, label: "Notas" },
  { to: "/reminders", icon: Bell, label: "Lembretes" },
  { to: "/contacts", icon: Users, label: "Contatos" },
  { to: "/tags", icon: Hash, label: "Tags" },
];

interface SidebarProps {
  status: WAStatus;
  onShowQR: () => void;
}

export function Sidebar({ status, onShowQR }: SidebarProps) {
  return (
    <aside className="w-60 flex-shrink-0 h-screen bg-white border-r border-gray-100 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-wa-green rounded-lg flex items-center justify-center">
            <span className="text-white text-base">💬</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 leading-tight">WA Notes</p>
            <p className="text-xs text-gray-400">Sistema de notas</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-wa-green/10 text-wa-teal"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* WhatsApp Status */}
      <div className="px-4 py-4 border-t border-gray-100">
        <WAStatusBadge status={status} />
        {(status === "DISCONNECTED" || status === "QR_READY") && (
          <button
            onClick={onShowQR}
            className="mt-2 w-full text-xs text-wa-teal hover:text-wa-dark font-medium py-1.5 px-3 rounded-lg border border-wa-green/30 hover:bg-wa-green/5 transition-all"
          >
            {status === "QR_READY" ? "Ver QR Code" : "Conectar WhatsApp"}
          </button>
        )}
      </div>
    </aside>
  );
}
