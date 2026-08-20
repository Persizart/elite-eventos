import type {
  Response,
} from "express"

import type {
  AuthenticatedRequest,
} from "../../middlewares/auth.middleware"

import {
  manageEventUpdateSchema,
} from "./event-management.schemas"

import {
  cancelManagedEvent,
  deleteManagedDraft,
  EventManagementError,
  updateManagedEvent,
} from "./event-management.service"

function getRouteParam(
  value:
    | string
    | string[]
    | undefined,
) {
  if (
    Array.isArray(value)
  ) {
    return value[0]
  }

  return value
}

function handleManagementError(
  error: unknown,
  response: Response,
) {
  if (
    error instanceof
    EventManagementError
  ) {
    return response
      .status(
        error.statusCode,
      )
      .json({
        message:
          error.message,
      })
  }

  return response
    .status(500)
    .json({
      message:
        "Erro interno do servidor.",
    })
}

export async function updateManagedEventController(
  request: AuthenticatedRequest,
  response: Response,
) {
  const eventId =
    getRouteParam(
      request.params.id,
    )

  if (
    !request.user ||
    !eventId
  ) {
    return response
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  const parsed =
    manageEventUpdateSchema.safeParse(
      request.body,
    )

  if (!parsed.success) {
    return response
      .status(400)
      .json({
        message:
          parsed.error
            .issues[0]
            ?.message ??
          "Dados inválidos.",
      })
  }

  try {
    const event =
      await updateManagedEvent({
        eventId,
        organizerId:
          request.user.id,
        ...parsed.data,
      })

    return response
      .status(200)
      .json({
        event,
      })
  } catch (error) {
    return handleManagementError(
      error,
      response,
    )
  }
}

export async function cancelManagedEventController(
  request: AuthenticatedRequest,
  response: Response,
) {
  const eventId =
    getRouteParam(
      request.params.id,
    )

  if (
    !request.user ||
    !eventId
  ) {
    return response
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const event =
      await cancelManagedEvent(
        eventId,
        request.user.id,
      )

    return response
      .status(200)
      .json({
        event,
      })
  } catch (error) {
    return handleManagementError(
      error,
      response,
    )
  }
}

export async function deleteManagedDraftController(
  request: AuthenticatedRequest,
  response: Response,
) {
  const eventId =
    getRouteParam(
      request.params.id,
    )

  if (
    !request.user ||
    !eventId
  ) {
    return response
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    await deleteManagedDraft(
      eventId,
      request.user.id,
    )

    return response
      .status(204)
      .send()
  } catch (error) {
    return handleManagementError(
      error,
      response,
    )
  }
}