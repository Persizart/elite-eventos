import { describe, expect, it } from "vitest"

import type { CustomerTicket, TicketStatus } from "../../../services/tickets.service"
import { getStatusClass, getStatusLabel, getTicketTab } from "./ticketModel"

function ticket(status: TicketStatus, eventDate: string): CustomerTicket {
  return {
    id: "ticket-1",
    ticketNumber: "ELT-1",
    manualCode: "ABC123",
    status,
    qrCodeDataUrl: "data:image/png;base64,",
    event: { id: "event-1", title: "Evento", posterUrl: null, venue: "Teatro", city: "Salvador", eventDate },
  }
}

describe("ticketModel", () => {
  const now = new Date("2026-08-22T12:00:00-03:00").getTime()

  it("separa ingressos válidos futuros dos históricos", () => {
    expect(getTicketTab(ticket("VALID", "2026-08-27T20:00:00-03:00"), now)).toBe("ACTIVE")
    expect(getTicketTab(ticket("VALID", "2026-08-20T20:00:00-03:00"), now)).toBe("HISTORY")
    expect(getTicketTab(ticket("USED", "2026-08-27T20:00:00-03:00"), now)).toBe("HISTORY")
  })

  it("prioriza o estado cancelado", () => {
    const cancelled = ticket("CANCELLED", "2026-08-27T20:00:00-03:00")
    expect(getTicketTab(cancelled, now)).toBe("CANCELLED")
    expect(getStatusLabel(cancelled)).toBe("Cancelado")
    expect(getStatusClass(cancelled)).toBe("is-cancelled")
  })
})
