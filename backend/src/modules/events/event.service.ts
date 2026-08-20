import {
  CatalogSource,
  EventStatus,
} from "../../generated/prisma/client"

import { prisma } from "../../lib/prisma"
import { getMovieById } from "../catalog/tmdb.provider"

import type {
  CreateEventInput,
  UpdateEventInput,
  PublicEventSearchInput,
} from "./event.schemas"

export class MovieNotFoundError extends Error {
  constructor() {
    super("Filme não encontrado no catálogo da TMDb")
    this.name = "MovieNotFoundError"
  }
}

export class EventNotFoundError extends Error {
  constructor() {
    super("Evento não encontrado")
    this.name = "EventNotFoundError"
  }
}

export class InvalidEventStateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "InvalidEventStateError"
  }
}

export async function createEvent(
  organizerId: string,
  input: CreateEventInput,
) {
  const movie = await getMovieById(input.externalId)

  if (!movie) {
    throw new MovieNotFoundError()
  }

  if (input.eventDate <= new Date()) {
    throw new InvalidEventStateError(
      "A data do evento deve estar no futuro",
    )
  }

  return prisma.event.create({
    data: {
      organizerId,

      catalogSource: CatalogSource.TMDB,
      externalId: movie.externalId,

      title: movie.title,
      description: movie.description || null,
      posterUrl: movie.posterUrl,

      venue: input.venue,
      city: input.city,
      eventDate: input.eventDate,

      price: input.price,

      capacity: input.capacity,
      availableCapacity: input.capacity,

      status: EventStatus.DRAFT,
    },
  })
}

export async function listOrganizerEvents(
  organizerId: string,
) {
  return prisma.event.findMany({
    where: {
      organizerId,
    },

    orderBy: {
      createdAt: "desc",
    },
  })
}

export async function updateEvent(
  organizerId: string,
  eventId: string,
  input: UpdateEventInput,
) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
  })

  if (!event || event.organizerId !== organizerId) {
    throw new EventNotFoundError()
  }

  if (event.status !== EventStatus.DRAFT) {
    throw new InvalidEventStateError(
      "Apenas eventos em rascunho podem ser editados",
    )
  }

  if (
    input.eventDate &&
    input.eventDate <= new Date()
  ) {
    throw new InvalidEventStateError(
      "A data do evento deve estar no futuro",
    )
  }

  let availableCapacity = event.availableCapacity

  if (input.capacity !== undefined) {
    const soldQuantity =
      event.capacity - event.availableCapacity

    if (input.capacity < soldQuantity) {
      throw new InvalidEventStateError(
        "A capacidade não pode ser menor que a quantidade já reservada",
      )
    }

    availableCapacity =
      input.capacity - soldQuantity
  }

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

export async function publishEvent(
  organizerId: string,
  eventId: string,
) {
  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
  })

  if (!event || event.organizerId !== organizerId) {
    throw new EventNotFoundError()
  }

  if (event.status !== EventStatus.DRAFT) {
    throw new InvalidEventStateError(
      "Apenas eventos em rascunho podem ser publicados",
    )
  }

  if (event.eventDate <= new Date()) {
    throw new InvalidEventStateError(
      "Não é possível publicar um evento com data passada",
    )
  }

  return prisma.event.update({
    where: {
      id: event.id,
    },

    data: {
      status: EventStatus.PUBLISHED,
    },
  })
}

export async function listPublicEvents(
  input: PublicEventSearchInput,
) {
  const search = input.q?.trim()

  return prisma.event.findMany({
    where: {
      status: EventStatus.PUBLISHED,

      eventDate: {
        gte: new Date(),
      },

      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                city: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                venue: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    },

    select: {
      id: true,
      title: true,
      description: true,
      posterUrl: true,
      venue: true,
      city: true,
      eventDate: true,
      price: true,
      capacity: true,
      availableCapacity: true,
    },

    orderBy: {
      eventDate: "asc",
    },
  })
}

export async function getPublicEventById(
  eventId: string,
) {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      status: EventStatus.PUBLISHED,
    },

    select: {
      id: true,
      title: true,
      description: true,
      posterUrl: true,
      venue: true,
      city: true,
      eventDate: true,
      price: true,
      capacity: true,
      availableCapacity: true,

      organizer: {
        select: {
          name: true,
        },
      },
    },
  })

  if (!event) {
    throw new EventNotFoundError()
  }

  return event
}