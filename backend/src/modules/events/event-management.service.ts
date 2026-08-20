import {
  prisma,
} from "../../lib/prisma"

export class EventManagementError
  extends Error {
  constructor(
    message: string,
    public statusCode: number,
  ) {
    super(message)
  }
}

interface UpdateManagedEventInput {
  eventId: string
  organizerId: string
  venue: string
  city: string
  eventDate: Date
  price: number
  capacity: number
}

async function getOrganizerEvent(
  eventId: string,
  organizerId: string,
) {
  const event =
    await prisma.event.findFirst({
      where: {
        id: eventId,
        organizerId,
      },
    })

  if (!event) {
    throw new EventManagementError(
      "Evento não encontrado.",
      404,
    )
  }

  return event
}

export async function updateManagedEvent(
  input: UpdateManagedEventInput,
) {
  const event =
    await getOrganizerEvent(
      input.eventId,
      input.organizerId,
    )

  if (
    event.status !== "DRAFT" &&
    event.status !== "PUBLISHED"
  ) {
    throw new EventManagementError(
      "Este evento não pode mais ser editado.",
      409,
    )
  }

  const committedCapacity =
    Math.max(
      0,
      event.capacity -
        event.availableCapacity,
    )

  if (
    input.capacity <
    committedCapacity
  ) {
    throw new EventManagementError(
      `A capacidade não pode ser menor que ${committedCapacity}, pois já existem lugares comprometidos.`,
      409,
    )
  }

  const availableCapacity =
    input.capacity -
    committedCapacity

  return prisma.event.update({
    where: {
      id: event.id,
    },
    data: {
      venue: input.venue,
      city: input.city,
      eventDate: input.eventDate,
      price: input.price,
      capacity: input.capacity,
      availableCapacity,
    },
  })
}

export async function cancelManagedEvent(
  eventId: string,
  organizerId: string,
) {
  const event =
    await getOrganizerEvent(
      eventId,
      organizerId,
    )

  if (
    event.status === "CANCELLED"
  ) {
    return event
  }

  if (
    event.status !== "PUBLISHED"
  ) {
    throw new EventManagementError(
      "Apenas eventos publicados podem ser cancelados.",
      409,
    )
  }

  return prisma.$transaction(
    async (transaction) => {
      const updatedEvent =
        await transaction.event.update({
          where: {
            id: event.id,
          },
          data: {
            status: "CANCELLED",
          },
        })

      await transaction.ticket.updateMany({
        where: {
          eventId: event.id,
          status: "VALID",
        },
        data: {
          status: "CANCELLED",
        },
      })

      await transaction.reservation.updateMany({
        where: {
          eventId: event.id,
          status: "PENDING",
        },
        data: {
          status: "CANCELLED",
        },
      })

      return updatedEvent
    },
  )
}

export async function deleteManagedDraft(
  eventId: string,
  organizerId: string,
) {
  const event =
    await getOrganizerEvent(
      eventId,
      organizerId,
    )

  if (
    event.status !== "DRAFT"
  ) {
    throw new EventManagementError(
      "Apenas rascunhos podem ser excluídos definitivamente.",
      409,
    )
  }

  const [
    reservationsCount,
    ticketsCount,
  ] =
    await prisma.$transaction([
      prisma.reservation.count({
        where: {
          eventId: event.id,
        },
      }),

      prisma.ticket.count({
        where: {
          eventId: event.id,
        },
      }),
    ])

  if (
    reservationsCount > 0 ||
    ticketsCount > 0
  ) {
    throw new EventManagementError(
      "Este rascunho possui dados relacionados e não pode ser excluído.",
      409,
    )
  }

  await prisma.event.delete({
    where: {
      id: event.id,
    },
  })
}