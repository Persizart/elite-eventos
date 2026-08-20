import {
  EventStatus,
  ReservationStatus,
} from "../../generated/prisma/client"

import { prisma } from "../../lib/prisma"

import type { CreateReservationInput } from "./reservation.schemas"

export class ReservationEventNotFoundError extends Error {
  constructor() {
    super("Evento não encontrado ou indisponível")
    this.name = "ReservationEventNotFoundError"
  }
}

export class InsufficientCapacityError extends Error {
  constructor() {
    super("Não há ingressos suficientes disponíveis")
    this.name = "InsufficientCapacityError"
  }
}

export async function createReservation(
  customerId: string,
  input: CreateReservationInput,
) {
  const event = await prisma.event.findFirst({
    where: {
      id: input.eventId,
      status: EventStatus.PUBLISHED,

      eventDate: {
        gt: new Date(),
      },
    },

    select: {
      id: true,
      price: true,
    },
  })

  if (!event) {
    throw new ReservationEventNotFoundError()
  }

  const expiresAt = new Date(
    Date.now() + 10 * 60 * 1000,
  )

  return prisma.$transaction(async (tx) => {
    const updated = await tx.event.updateMany({
      where: {
        id: event.id,

        status: EventStatus.PUBLISHED,

        eventDate: {
          gt: new Date(),
        },

        availableCapacity: {
          gte: input.quantity,
        },
      },

      data: {
        availableCapacity: {
          decrement: input.quantity,
        },
      },
    })

    if (updated.count !== 1) {
      throw new InsufficientCapacityError()
    }

    const totalPrice =
      Number(event.price) * input.quantity

    const reservation = await tx.reservation.create({
      data: {
        customerId,
        eventId: event.id,

        quantity: input.quantity,

        unitPrice: event.price,
        totalPrice,

        status: ReservationStatus.PENDING,

        expiresAt,
      },

      include: {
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

    return reservation
  })
}

export async function listCustomerReservations(
  customerId: string,
) {
  return prisma.reservation.findMany({
    where: {
      customerId,
    },

    include: {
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
}