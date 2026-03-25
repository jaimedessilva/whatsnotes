import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import type {
  Message,
  PaginatedResponse,
  MessagesQuery,
  SendMessagePayload,
} from "../types";

export function useMessages(query: MessagesQuery = {}) {
  return useQuery<PaginatedResponse<Message>>({
    queryKey: ["messages", query],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query.search) params.set("search", query.search);
      if (query.tag) params.set("tag", query.tag);
      if (query.isNote !== undefined) params.set("isNote", String(query.isNote));
      if (query.isReminder !== undefined) params.set("isReminder", String(query.isReminder));
      if (query.contactId) params.set("contactId", query.contactId);
      if (query.page) params.set("page", String(query.page));
      if (query.limit) params.set("limit", String(query.limit));
      const { data } = await api.get<PaginatedResponse<Message>>(`/messages?${params}`);
      return data;
    },
  });
}

export function useMessage(id: string) {
  return useQuery<Message>({
    queryKey: ["messages", id],
    queryFn: async () => {
      const { data } = await api.get<Message>(`/messages/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: SendMessagePayload) => {
      const { data } = await api.post("/messages/send", payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useUpdateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: Partial<Message> & { id: string }) => {
      const { data } = await api.patch<Message>(`/messages/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useDeleteMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/messages/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}

export function useTags() {
  return useQuery<string[]>({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data } = await api.get<string[]>("/messages/tags");
      return data;
    },
  });
}
