import { useState, useEffect } from "react";
import { socket } from "../lib/socket";
import { useQueryClient } from "@tanstack/react-query";
import type { WAStatus, Message } from "../types";

export function useWhatsApp() {
  const [status, setStatus] = useState<WAStatus>("DISCONNECTED");
  const [qr, setQr] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("wa:status", ({ status }: { status: WAStatus }) => {
      setStatus(status);
      if (status === "CONNECTED") setQr(null);
    });

    socket.on("wa:qr", ({ qr }: { qr: string }) => {
      setQr(qr);
    });

    socket.on("wa:message", (_msg: Message) => {
      // Invalida queries para atualizar a lista em tempo real
      qc.invalidateQueries({ queryKey: ["messages"] });
      qc.invalidateQueries({ queryKey: ["contacts"] });
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("wa:status");
      socket.off("wa:qr");
      socket.off("wa:message");
    };
  }, [qc]);

  return { status, qr, connected };
}
