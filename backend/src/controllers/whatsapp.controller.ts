import { Request, Response } from "express";
import { WhatsAppService } from "../services/whatsapp.service.js";

export class WhatsAppController {
  constructor(private waService: WhatsAppService) {}

  getStatus = (_req: Request, res: Response) => {
    res.json({ status: this.waService.getStatus() });
  };
}
