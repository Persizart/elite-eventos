import {
  EventStatus,
  TicketStatus,
  ValidationResult,
} from "../../generated/prisma/client"

import { prisma } from "../../lib/prisma"
import { hashValidationToken } from "../../lib/ticket-security"

import type { ValidateTicketInput } from "./gate.schemas"

export class GateEventNotFoundError extends Error {
  constructor() {
    super("Evento não encontrado")
    this.name = "GateEventNotFoundError"
  }
}

function normalizeManualCode(
  code: string,
) {
  return code.trim().toUpperCase()
}

export async function validateTicket(
  gateUserId: string,
  input: ValidateTicketInput,
) {
  const event = await prisma.event.findFirst({
    where: {
      id: input.eventId,
      status: EventStatus.PUBLISHED,
    },

    select: {
      id: true,
      title: true,
      eventDate: true,
      venue: true,
      city: true,
    },
  })

  if (!event) {
    throw new GateEventNotFoundError()
  }

  let ticket = null

  if (input.validationToken) {
    const tokenHash = hashValidationToken(
      input.validationToken,
    )

    ticket = await prisma.ticket.findUnique({
      where: {
        validationTokenHash: tokenHash,
      },

      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    })
  }

  if (input.manualCode) {
    ticket = await prisma.ticket.findUnique({
      where: {
        manualCode: normalizeManualCode(
          input.manualCode,
        ),
      },

      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    })
  }

  if (!ticket) {
    await prisma.ticketValidation.create({
      data: {
        ticketId: null,
        eventId: event.id,
        gateUserId,
        result: ValidationResult.INVALID,
      },
    })

    return {
      result: "INVALID" as const,
      message: "Ingresso inválido",
    }
  }

  if (ticket.eventId !== event.id) {
    await prisma.ticketValidation.create({
      data: {
        ticketId: ticket.id,
        eventId: event.id,
        gateUserId,
        result: ValidationResult.WRONG_EVENT,
      },
    })

    return {
      result: "WRONG_EVENT" as const,
      message: "Ingresso pertence a outro evento",

      ticket: {
        ticketNumber: ticket.ticketNumber,
        eventTitle: ticket.event.title,
      },
    }
  }

  if (ticket.status === TicketStatus.USED) {
    await prisma.ticketValidation.create({
      data: {
        ticketId: ticket.id,
        eventId: event.id,
        gateUserId,
        result:
          ValidationResult.ALREADY_USED,
      },
    })

    return {
      result: "ALREADY_USED" as const,
      message: "Ingresso já utilizado",

      ticket: {
        ticketNumber: ticket.ticketNumber,
        usedAt: ticket.usedAt,
      },
    }
  }

  if (ticket.status !== TicketStatus.VALID) {
    await prisma.ticketValidation.create({
      data: {
        ticketId: ticket.id,
        eventId: event.id,
        gateUserId,
        result: ValidationResult.INVALID,
      },
    })

    return {
      result: "INVALID" as const,
      message: "Ingresso inválido",
    }
  }

  return prisma.$transaction(async (tx) => {
    const now = new Date()

    const updated =
      await tx.ticket.updateMany({
        where: {
          id: ticket.id,
          eventId: event.id,
          status: TicketStatus.VALID,
        },

        data: {
          status: TicketStatus.USED,
          usedAt: now,
        },
      })

    if (updated.count !== 1) {
      const currentTicket =
        await tx.ticket.findUnique({
          where: {
            id: ticket.id,
          },
        })

      const result =
        currentTicket?.status ===
        TicketStatus.USED
          ? ValidationResult.ALREADY_USED
          : ValidationResult.INVALID

      await tx.ticketValidation.create({
        data: {
          ticketId: ticket.id,
          eventId: event.id,
          gateUserId,
          result,
        },
      })

      if (
        result ===
        ValidationResult.ALREADY_USED
      ) {
        return {
          result: "ALREADY_USED" as const,
          message: "Ingresso já utilizado",
        }
      }

      return {
        result: "INVALID" as const,
        message: "Ingresso inválido",
      }
    }

    await tx.ticketValidation.create({
      data: {
        ticketId: ticket.id,
        eventId: event.id,
        gateUserId,
        result: ValidationResult.VALID,
      },
    })

    return {
      result: "VALID" as const,
      message: "Ingresso válido",

      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        manualCode: ticket.manualCode,
        status: TicketStatus.USED,
        usedAt: now,
      },

      event,
    }
  })
}