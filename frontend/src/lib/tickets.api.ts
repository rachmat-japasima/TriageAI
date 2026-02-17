import { Ticket } from "@/types/ticket.type";
import { api } from "./axios";

export async function getTickets(): Promise<Ticket[]> {
  const { data } = await api.get("/tickets");
  return data;
}

export async function getTicketById(id: string): Promise<Ticket> {
  const { data } = await api.get(`/tickets/${id}`);
  return data;
}

export async function updateDraft(
  id: string,
  aiDraft: string,
): Promise<Ticket> {
  const { data } = await api.patch(`/tickets/${id}/draft`, { aiDraft });
  return data;
}

export async function resolveTicket(id: string): Promise<Ticket> {
  const { data } = await api.post(`/tickets/${id}/resolve`);
  return data;
}

export async function createTicket(payload: {
  subject: string;
  complaint: string;
  customerEmail?: string;
}): Promise<Ticket> {
  const { data } = await api.post("/tickets", payload);
  return data;
}
