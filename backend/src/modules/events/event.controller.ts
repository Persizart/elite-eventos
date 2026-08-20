import type { Request, Response } from "express"

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware"

import {
  createEventSchema,
  updateEventSchema,
  publicEventSearchSchema,
} from "./event.schemas"

import {
  createEvent,
  listOrganizerEvents,
  updateEvent,
  publishEvent,
  listPublicEvents,
  getPublicEventById,
  MovieNotFoundError,
  EventNotFoundError,
  InvalidEventStateError,
} from "./event.service"

function getRouteParam(
  param: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(param)) {
    return param[0]
  }

  return param
}

export async function createEventController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const parsed = createEventSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      message: "Dados inválidos",
      errors: parsed.error.flatten().fieldErrors,
    })
  }

  try {
    const event = await createEvent(
      req.user.id,
      parsed.data,
    )

    return res.status(201).json({
      event,
    })
  } catch (error) {
    if (error instanceof MovieNotFoundError) {
      return res.status(404).json({
        message: error.message,
      })
    }

    if (error instanceof InvalidEventStateError) {
      return res.status(400).json({
        message: error.message,
      })
    }

    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function listOrganizerEventsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  try {
    const events = await listOrganizerEvents(
      req.user.id,
    )

    return res.status(200).json({
      events,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function updateEventController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const eventId = getRouteParam(req.params.id)

  if (!eventId) {
    return res.status(400).json({
      message: "ID do evento não informado",
    })
  }

  const parsed = updateEventSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      message: "Dados inválidos",
      errors: parsed.error.flatten().fieldErrors,
    })
  }

  try {
    const event = await updateEvent(
      req.user.id,
      eventId,
      parsed.data,
    )

    return res.status(200).json({
      event,
    })
  } catch (error) {
    if (error instanceof EventNotFoundError) {
      return res.status(404).json({
        message: error.message,
      })
    }

    if (error instanceof InvalidEventStateError) {
      return res.status(400).json({
        message: error.message,
      })
    }

    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function publishEventController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const eventId = getRouteParam(req.params.id)

  if (!eventId) {
    return res.status(400).json({
      message: "ID do evento não informado",
    })
  }

  try {
    const event = await publishEvent(
      req.user.id,
      eventId,
    )

    return res.status(200).json({
      message: "Evento publicado com sucesso",
      event,
    })
  } catch (error) {
    if (error instanceof EventNotFoundError) {
      return res.status(404).json({
        message: error.message,
      })
    }

    if (error instanceof InvalidEventStateError) {
      return res.status(400).json({
        message: error.message,
      })
    }

    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function listPublicEventsController(
  req: Request,
  res: Response,
) {
  const parsed = publicEventSearchSchema.safeParse(
    req.query,
  )

  if (!parsed.success) {
    return res.status(400).json({
      message: "Parâmetros de busca inválidos",
    })
  }

  try {
    const events = await listPublicEvents(parsed.data)

    return res.status(200).json({
      events,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function getPublicEventController(
  req: Request,
  res: Response,
) {
  const eventId = getRouteParam(req.params.id)

  if (!eventId) {
    return res.status(400).json({
      message: "ID do evento não informado",
    })
  }

  try {
    const event = await getPublicEventById(eventId)

    return res.status(200).json({
      event,
    })
  } catch (error) {
    if (error instanceof EventNotFoundError) {
      return res.status(404).json({
        message: error.message,
      })
    }

    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}