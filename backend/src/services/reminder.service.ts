import { prisma } from "../lib/prisma.js";

export class ReminderService {
  private waService: { sendMessage: (to: string, body: string) => Promise<void> };
  private intervalId: NodeJS.Timeout | null = null;

  constructor(waService: { sendMessage: (to: string, body: string) => Promise<void> }) {
    this.waService = waService;
  }

  /**
   * Parseia comandos como:
   * !lembrete 10min Tomar remédio
   * !lembrete 14:30 Reunião
   * !lembrete amanhã 09:00 Academia
   */
  parseReminderCommand(body: string): { scheduledAt: Date; text: string } | null {
    const cleaned = body.replace(/^!lembrete\s*/i, "").trim();

    // Padrão: Xmin ou Xh
    const relativeMatch = cleaned.match(/^(\d+)(min|h)\s+(.+)/i);
    if (relativeMatch) {
      const amount = parseInt(relativeMatch[1]);
      const unit = relativeMatch[2].toLowerCase();
      const text = relativeMatch[3];
      const now = new Date();
      if (unit === "min") now.setMinutes(now.getMinutes() + amount);
      if (unit === "h") now.setHours(now.getHours() + amount);
      return { scheduledAt: now, text };
    }

    // Padrão: HH:MM texto
    const timeMatch = cleaned.match(/^(\d{1,2}):(\d{2})\s+(.+)/);
    if (timeMatch) {
      const hours = parseInt(timeMatch[1]);
      const minutes = parseInt(timeMatch[2]);
      const text = timeMatch[3];
      const scheduledAt = new Date();
      scheduledAt.setHours(hours, minutes, 0, 0);
      if (scheduledAt <= new Date()) {
        scheduledAt.setDate(scheduledAt.getDate() + 1);
      }
      return { scheduledAt, text };
    }

    // Padrão: amanhã HH:MM texto
    const tomorrowMatch = cleaned.match(/^amanhã\s+(\d{1,2}):(\d{2})\s+(.+)/i);
    if (tomorrowMatch) {
      const hours = parseInt(tomorrowMatch[1]);
      const minutes = parseInt(tomorrowMatch[2]);
      const text = tomorrowMatch[3];
      const scheduledAt = new Date();
      scheduledAt.setDate(scheduledAt.getDate() + 1);
      scheduledAt.setHours(hours, minutes, 0, 0);
      return { scheduledAt, text };
    }

    return null;
  }

  async createFromMessage(body: string, phoneNumber: string, messageId: string): Promise<void> {
    const parsed = this.parseReminderCommand(body);
    if (!parsed) return;

    await prisma.reminder.create({
      data: {
        messageId,
        phoneNumber,
        body: parsed.text,
        scheduledAt: parsed.scheduledAt,
        status: "PENDING",
      },
    });

    console.log(`[Reminder] Criado para ${phoneNumber} em ${parsed.scheduledAt.toISOString()}`);
  }

  startScheduler(): void {
    if (this.intervalId) return;

    this.intervalId = setInterval(async () => {
      await this.processPendingReminders();
    }, 30_000); // checar a cada 30 segundos

    console.log("[Reminder] Scheduler iniciado");
  }

  stopScheduler(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async processPendingReminders(): Promise<void> {
    const now = new Date();
    const pending = await prisma.reminder.findMany({
      where: {
        status: "PENDING",
        scheduledAt: { lte: now },
      },
    });

    for (const reminder of pending) {
      try {
        const to = `${reminder.phoneNumber}@c.us`;
        await this.waService.sendMessage(to, `⏰ *Lembrete:* ${reminder.body}`);
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: { status: "SENT", sentAt: new Date() },
        });
        console.log(`[Reminder] Enviado para ${reminder.phoneNumber}`);
      } catch (err) {
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: { status: "FAILED" },
        });
        console.error(`[Reminder] Falha ao enviar para ${reminder.phoneNumber}:`, err);
      }
    }
  }
}
