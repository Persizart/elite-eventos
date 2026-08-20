import { api } from "./api"

export type TicketStatus =
  | "VALID"
  | "USED"
  | "CANCELLED"

export interface TicketEvent {
  id: string
  title: string
  posterUrl: string | null
  venue: string
  city: string
  eventDate: string
}

export interface CustomerTicket {
  id: string
  ticketNumber: string
  manualCode: string
  status: TicketStatus
  qrCodeDataUrl: string
  createdAt?: string
  usedAt?: string | null
  event: TicketEvent
}

export interface SharedTicket
  extends CustomerTicket {}

export async function getMyTickets() {
  const response = await api.get<{
    tickets: CustomerTicket[]
  }>("/tickets/mine")

  return response.data.tickets
}

export async function createTicketShareLink(
  ticketId: string,
) {
  const response = await api.post<{
    shareToken: string
    sharePath?: string
  }>(`/tickets/${ticketId}/share`)

  return response.data
}

export async function getSharedTicket(
  shareToken: string,
) {
  const response = await api.get<{
    ticket: SharedTicket
  }>(
    `/tickets/shared/${shareToken}`,
  )

  return response.data.ticket
}