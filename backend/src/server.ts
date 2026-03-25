import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { Server as SocketServer } from "socket.io";
import cors from "cors";
import { createRoutes } from "./routes/index.js";
import { WhatsAppService } from "./services/whatsapp.service.js";

const app = express();
const httpServer = createServer(app);

const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:5173" }));
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Inicializa o serviço do WhatsApp
const waService = new WhatsAppService(io);

// Rotas REST
app.use("/api", createRoutes(waService));

// Socket.IO - conexões de clientes
io.on("connection", (socket) => {
  console.log(`[Socket] Cliente conectado: ${socket.id}`);

  // Envia o status atual ao conectar
  socket.emit("wa:status", { status: waService.getStatus() });

  socket.on("disconnect", () => {
    console.log(`[Socket] Cliente desconectado: ${socket.id}`);
  });
});

const PORT = parseInt(process.env.PORT ?? "3001");

httpServer.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📡 Socket.IO ativo`);
  console.log(`📊 Health check: http://localhost:${PORT}/health\n`);

  // Inicializa o WhatsApp após o servidor estar pronto
  waService.initialize().catch((err) => {
    console.error("[WhatsApp] Erro na inicialização:", err);
  });
});

export { io };
