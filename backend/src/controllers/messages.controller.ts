import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { WhatsAppService } from "../services/whatsapp.service.js";
import { z } from "zod";

const sendMessageSchema = z.object({
  phoneNumber: z.string().min(10),
  body: z.string().min(1),
  isNote: z.boolean().optional(),
});

const querySchema = z.object({
  search: z.string().optional(),
  tag: z.string().optional(),
  isNote: z.coerce.boolean().optional(),
  isReminder: z.coerce.boolean().optional(),
  contactId: z.string().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20),
});

export class MessagesController {
  constructor(private waService: WhatsAppService) {}

  listMessages = async (req: Request, res: Response) => {
    try {
      const query = querySchema.parse(req.query);
      const skip = (query.page - 1) * query.limit;

      const where: Record<string, unknown> = {};

      if (query.search) {
        where.body = { contains: query.search, mode: "insensitive" };
      }
      if (query.tag) {
        where.tags = { has: query.tag };
      }
      if (query.isNote !== undefined) {
        where.isNote = query.isNote;
      }
      if (query.isReminder !== undefined) {
        where.isReminder = query.isReminder;
      }
      if (query.contactId) {
        where.contactId = query.contactId;
      }

      const [messages, total] = await Promise.all([
        prisma.message.findMany({
          where,
          include: { contact: true },
          orderBy: { timestamp: "desc" },
          skip,
          take: query.limit,
        }),
        prisma.message.count({ where }),
      ]);

      res.json({
        data: messages,
        meta: {
          total,
          page: query.page,
          limit: query.limit,
          totalPages: Math.ceil(total / query.limit),
        },
      });
    } catch (err) {
      res.status(400).json({ error: "Parâmetros inválidos", details: err });
    }
  };

  getMessage = async (req: Request, res: Response) => {
    const message = await prisma.message.findUnique({
      where: { id: req.params.id },
      include: { contact: true },
    });

    if (!message) {
      return res.status(404).json({ error: "Mensagem não encontrada" });
    }

    res.json(message);
  };

  sendMessage = async (req: Request, res: Response) => {
    try {
      const body = sendMessageSchema.parse(req.body);
      const to = `${body.phoneNumber}@c.us`;

      await this.waService.sendMessage(to, body.body);

      // A mensagem será capturada pelo evento message_create do WhatsApp
      res.json({ success: true, message: "Mensagem enviada com sucesso" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao enviar mensagem";
      res.status(500).json({ error: message });
    }
  };

  updateMessage = async (req: Request, res: Response) => {
    const { tags, isNote, isReminder, reminderAt } = req.body;

    const message = await prisma.message.update({
      where: { id: req.params.id },
      data: {
        ...(tags !== undefined && { tags }),
        ...(isNote !== undefined && { isNote }),
        ...(isReminder !== undefined && { isReminder }),
        ...(reminderAt !== undefined && { reminderAt: new Date(reminderAt) }),
      },
      include: { contact: true },
    });

    res.json(message);
  };

  deleteMessage = async (req: Request, res: Response) => {
    await prisma.message.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  };

  getAllTags = async (_req: Request, res: Response) => {
    const messages = await prisma.message.findMany({
      select: { tags: true },
    });
    const tags = [...new Set(messages.flatMap((m) => m.tags))].sort();
    res.json(tags);
  };
}
