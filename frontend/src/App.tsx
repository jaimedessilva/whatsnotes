import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { QRModal } from "./components/QRModal";
import { useWhatsApp } from "./hooks/useWhatsApp";
import { DashboardPage } from "./pages/DashboardPage";
import { MessagesPage } from "./pages/MessagesPage";
import { NotesPage } from "./pages/NotesPage";
import { RemindersPage } from "./pages/RemindersPage";
import { ContactsPage } from "./pages/ContactsPage";
import { TagsPage } from "./pages/TagsPage";

export default function App() {
  const { status, qr } = useWhatsApp();
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <Sidebar status={status} onShowQR={() => setShowQR(true)} />

      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/tags" element={<TagsPage />} />
        </Routes>
      </main>

      {showQR && qr && (
        <QRModal qr={qr} onClose={() => setShowQR(false)} />
      )}
      {status === "QR_READY" && qr && !showQR && (
        <div
          className="fixed bottom-6 right-6 bg-wa-green text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-lg cursor-pointer hover:bg-wa-teal transition-colors animate-bounce"
          onClick={() => setShowQR(true)}
        >
          📱 QR Code disponível — clique para escanear
        </div>
      )}
    </div>
  );
}
