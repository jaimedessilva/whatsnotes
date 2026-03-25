import { Router } from "express";
import { MessagesController } from "../controllers/messages.controller.js";
import { ContactsController } from "../controllers/contacts.controller.js";
import { WhatsAppController } from "../controllers/whatsapp.controller.js";
import { WhatsAppService } from "../services/whatsapp.service.js";

export function createRoutes(waService: WhatsAppService): Router {
  const router = Router();
  const messagesCtrl = new MessagesController(waService);
  const contactsCtrl = new ContactsController();
  const waCtrl = new WhatsAppController(waService);

  // WhatsApp
  router.get("/whatsapp/status", waCtrl.getStatus);

  // Messages
  router.get("/messages", messagesCtrl.listMessages);
  router.get("/messages/tags", messagesCtrl.getAllTags);
  router.get("/messages/:id", messagesCtrl.getMessage);
  router.post("/messages/send", messagesCtrl.sendMessage);
  router.patch("/messages/:id", messagesCtrl.updateMessage);
  router.delete("/messages/:id", messagesCtrl.deleteMessage);

  // Contacts
  router.get("/contacts", contactsCtrl.listContacts);
  router.get("/contacts/:id", contactsCtrl.getContact);
  router.patch("/contacts/:id", contactsCtrl.updateContact);

  return router;
}
