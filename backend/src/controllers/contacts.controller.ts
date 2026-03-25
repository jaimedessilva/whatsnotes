import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export class ContactsController {
  listContacts = async (_req: Request, res: Response) => {
    const contacts = await prisma.contact.findMany({
      include: {
        _count: { select: { messages: true } },
        messages: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
      orderBy: { updatedAt: "desc" },
    });
    res.json(contacts);
  };

  getContact = async (req: Request, res: Response) => {
    const contact = await prisma.contact.findUnique({
      where: { id: req.params.id },
      include: {
        messages: {
          orderBy: { timestamp: "desc" },
        },
      },
    });

    if (!contact) {
      return res.status(404).json({ error: "Contato não encontrado" });
    }

    res.json(contact);
  };

  updateContact = async (req: Request, res: Response) => {
    const { name } = req.body;
    const contact = await prisma.contact.update({
      where: { id: req.params.id },
      data: { name },
    });
    res.json(contact);
  };
}
