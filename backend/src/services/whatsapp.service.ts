import { Client, LocalAuth, Message as WAMessage } from "whatsapp-web.js";
import qrcode from "qrcode";
import { Server as SocketServer } from "socket.io";
import { prisma } from "../lib/prisma.js";
import { ReminderService } from "./reminder.service.js";

export type WAStatus =
  | "DISCONNECTED"
  | "QR_READY"
  | "AUTHENTICATING"
  | "CONNECTED";

export class WhatsAppService {
  private client: Client;
  private io: SocketServer;
  private status: WAStatus = "DISCONNECTED";
  private reminderService: ReminderService;

  constructor(io: SocketServer) {
    this.io = io;
    this.reminderService = new ReminderService(this);

    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: process.env.WA_SESSION_PATH ?? "./.wa-session",
      }),
      puppeteer: {
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--single-process",
          "--disable-gpu",
        ],
      },
    });

    this.setupListeners();
  }

  private setStatus(status: WAStatus) {
    this.status = status;
    this.io.emit("wa:status", { status });
    console.log(`[WhatsApp] Status: ${status}`);
  }

  private setupListeners() {
    this.client.on("qr", async (qr) => {
      this.setStatus("QR_READY");
      const qrDataUrl = await qrcode.toDataURL(qr);
      this.io.emit("wa:qr", { qr: qrDataUrl });
      console.log("[WhatsApp] QR code gerado");
    });

    this.client.on("authenticated", () => {
      this.setStatus("AUTHENTICATING");
    });

    this.client.on("ready", () => {
      this.setStatus("CONNECTED");
      this.reminderService.startScheduler();
    });

    this.client.on("disconnected", (reason) => {
      this.setStatus("DISCONNECTED");
      console.log("[WhatsApp] Desconectado:", reason);
    });

    this.client.on("message", async (msg) => {
      await this.handleIncomingMessage(msg);
    });

    this.client.on("message_create", async (msg) => {
      // Captura mensagens enviadas pelo próprio número conectado
      if (msg.fromMe) {
        await this.handleOutgoingMessage(msg);
      }
    });
  }

  private async handleIncomingMessage(msg: WAMessage) {
    try {
      const contact = await msg.getContact();
      const phoneNumber = msg.from.replace("@c.us", "");

      const dbContact = await prisma.contact.upsert({
        where: { phoneNumber },
        update: {
          pushName: contact.pushname ?? undefined,
          name: contact.name ?? undefined,
        },
        create: {
          phoneNumber,
          pushName: contact.pushname ?? undefined,
          name: contact.name ?? undefined,
        },
      });

      const message = await prisma.message.create({
        data: {
          waMessageId: msg.id.id,
          contactId: dbContact.id,
          body: msg.body,
          direction: "INBOUND",
          timestamp: new Date(msg.timestamp * 1000),
          isNote: this.isNoteCommand(msg.body),
          isReminder: this.isReminderCommand(msg.body),
          tags: this.extractTags(msg.body),
        },
        include: { contact: true },
      });

      // Processar comandos especiais
      if (this.isReminderCommand(msg.body)) {
        await this.reminderService.createFromMessage(
          msg.body,
          phoneNumber,
          message.id
        );
        await this.sendMessage(
          msg.from,
          "⏰ Lembrete criado! Vou te avisar no horário marcado."
        );
      } else if (this.isNoteCommand(msg.body)) {
        await this.sendMessage(msg.from, "📝 Nota salva com sucesso!");
      }

      this.io.emit("wa:message", message);
      console.log(`[WhatsApp] Mensagem recebida de ${phoneNumber}`);
    } catch (err) {
      console.error("[WhatsApp] Erro ao processar mensagem:", err);
    }
  }

  private async handleOutgoingMessage(msg: WAMessage) {
    try {
      const phoneNumber = msg.to.replace("@c.us", "");

      const dbContact = await prisma.contact.upsert({
        where: { phoneNumber },
        update: {},
        create: { phoneNumber },
      });

      const message = await prisma.message.create({
        data: {
          waMessageId: msg.id.id,
          contactId: dbContact.id,
          body: msg.body,
          direction: "OUTBOUND",
          timestamp: new Date(msg.timestamp * 1000),
          tags: this.extractTags(msg.body),
        },
        include: { contact: true },
      });

      this.io.emit("wa:message", message);
    } catch (err) {
      console.error("[WhatsApp] Erro ao salvar mensagem enviada:", err);
    }
  }

  private isNoteCommand(body: string): boolean {
    return body.toLowerCase().startsWith("!nota") || body.startsWith("📝");
  }

  private isReminderCommand(body: string): boolean {
    return (
      body.toLowerCase().startsWith("!lembrete") || body.startsWith("⏰")
    );
  }

  private extractTags(body: string): string[] {
    const tagRegex = /#(\w+)/g;
    const matches = body.match(tagRegex);
    return matches ? matches.map((t) => t.slice(1).toLowerCase()) : [];
  }

  async sendMessage(to: string, body: string): Promise<void> {
    if (this.status !== "CONNECTED") {
      throw new Error("WhatsApp não está conectado");
    }
    await this.client.sendMessage(to, body);
  }

  async initialize(): Promise<void> {
    console.log("[WhatsApp] Inicializando cliente...");
    await this.client.initialize();
  }

  getStatus(): WAStatus {
    return this.status;
  }

  getClient(): Client {
    return this.client;
  }
}
