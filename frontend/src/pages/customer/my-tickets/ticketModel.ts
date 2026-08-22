import type { CustomerTicket } from "../../../services/tickets.service"

export type TicketTab = "ACTIVE" | "HISTORY" | "CANCELLED"

export function getStatusLabel(ticket: CustomerTicket) {
  if (ticket.status === "CANCELLED") return "Cancelado"
  if (ticket.status === "USED") return "Usado"
  return "Válido"
}

export function getStatusClass(ticket: CustomerTicket) {
  if (ticket.status === "CANCELLED") return "is-cancelled"
  if (ticket.status === "USED") return "is-used"
  return "is-valid"
}

export function getTicketTab(ticket: CustomerTicket, now = Date.now()): TicketTab {
  if (ticket.status === "CANCELLED") return "CANCELLED"
  if (ticket.status === "USED" || new Date(ticket.event.eventDate).getTime() < now) return "HISTORY"
  return "ACTIVE"
}
