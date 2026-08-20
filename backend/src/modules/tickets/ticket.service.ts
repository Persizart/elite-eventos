import { prisma } from "../../lib/prisma"

import {
  createValidationToken,
  hashValidationToken,
} from "../../lib/ticket-security"

import { generateQRCode } from "./qr.service"

export class TicketNotFoundError extends Error {
  constructor() {
    super("Ingresso não encontrado")
    this.name = "TicketNotFoundError"
  }
}

async function serializeTicket(
  ticket: {
    id: string
    ticketNumber: string
    manualCode: string
    validationTokenHash: string
    status: string
    createdAt: Date
    usedAt: Date | null

    event: {
      id: string
      title: string
      posterUrl: string | null
      venue: string
      city: string
      eventDate: Date
    }
  },
) {
  const validationToken =
    createValidationToken(ticket.id)

  const calculatedHash =
    hashValidationToken(validationToken)

  if (
    calculatedHash !==
    ticket.validationTokenHash
  ) {
    throw new Error(
      "Falha ao reconstruir token do ingresso",
    )
  }

  const qrCodeDataUrl =
    await generateQRCode(validationToken)

  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    manualCode: ticket.manualCode,
    status: ticket.status,
    createdAt: ticket.createdAt,
    usedAt: ticket.usedAt,

    qrCodeDataUrl,

    event: ticket.event,
  }
}

export async function listCustomerTickets(
  customerId: string,
) {
  const tickets =
    await prisma.ticket.findMany({
      where: {
        ownerId: customerId,
      },

      select: {
        id: true,
        ticketNumber: true,
        manualCode: true,
        validationTokenHash: true,
        status: true,
        createdAt: true,
        usedAt: true,

        event: {
          select: {
            id: true,
            title: true,
            posterUrl: true,
            venue: true,
            city: true,
            eventDate: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    })

  return Promise.all(
    tickets.map(serializeTicket),
  )
}

export async function getCustomerTicket(
  customerId: string,
  ticketId: string,
) {
  const ticket =
    await prisma.ticket.findFirst({
      where: {
        id: ticketId,
        ownerId: customerId,
      },

      select: {
        id: true,
        ticketNumber: true,
        manualCode: true,
        validationTokenHash: true,
        status: true,
        createdAt: true,
        usedAt: true,

        event: {
          select: {
            id: true,
            title: true,
            posterUrl: true,
            venue: true,
            city: true,
            eventDate: true,
          },
        },
      },
    })

  if (!ticket) {
    throw new TicketNotFoundError()
  }

  return serializeTicket(ticket)
}