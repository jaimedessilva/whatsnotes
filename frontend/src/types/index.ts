export type Direction = "INBOUND" | "OUTBOUND";
export type ReminderStatus = "PENDING" | "SENT" | "FAILED" | "CANCELLED";
export type WAStatus = "DISCONNECTED" | "QR_READY" | "AUTHENTICATING" | "CONNECTED";

export interface Contact {
  id: string;
  phoneNumber: string;
  name: string | null;
  pushName: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
  messages?: Message[];
}

export interface Message {
  id: string;
  waMessageId: string | null;
  contactId: string;
  contact: Contact;
  body: string;
  direction: Direction;
  timestamp: string;
  isNote: boolean;
  isReminder: boolean;
  reminderAt: string | null;
  tags: string[];
  metadata: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  messageId: string;
  phoneNumber: string;
  body: string;
  scheduledAt: string;
  status: ReminderStatus;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SendMessagePayload {
  phoneNumber: string;
  body: string;
  isNote?: boolean;
}

export interface MessagesQuery {
  search?: string;
  tag?: string;
  isNote?: boolean;
  isReminder?: boolean;
  contactId?: string;
  page?: number;
  limit?: number;
}
