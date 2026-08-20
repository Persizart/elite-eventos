import { randomBytes } from "node:crypto"

import { prisma } from "../../lib/prisma"

import { createValidationToken } from "../../lib/ticket-security"
import { generateQRCode } from "./qr.service"

export class SharedTicketNotFoundError extends Error {
  constructor() {
    super("Ingresso compartilhado não encontrado")
    this.name = "SharedTicketNotFoundError"
  }
}

function generateShareToken() {
  return randomBytes(32).toString("base64url")
}

export async function createTicketShareLink(
  customerId: string,
  ticketId: string,
) {
  const ticket = await prisma.ticket.findFirst({
    where: {
      id: ticketId,
      ownerId: customerId,
    },
  })

  if (!ticket) {
    throw new SharedTicketNotFoundError()
  }

  if (ticket.shareToken) {
    return {
      shareToken: ticket.shareToken,
    }
  }

  const shareToken = generateShareToken()

  const updatedTicket = await prisma.ticket.update({
    where: {
      id: ticket.id,
    },

    data: {
      shareToken,
    },
  })

  return {
    shareToken: updatedTicket.shareToken,
  }
}

export async function getSharedTicket(
  shareToken: string,
) {
  const ticket = await prisma.ticket.findUnique({
    where: {
      shareToken,
    },

    select: {
      id: true,
      ticketNumber: true,
      manualCode: true,
      status: true,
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
    throw new SharedTicketNotFoundError()
  }

  const validationToken = createValidationToken(
    ticket.id,
  )

  const qrCodeDataUrl =
    await generateQRCode(validationToken)

  return {
    ...ticket,
    qrCodeDataUrl,
  }
}