import type {
  Request,
  Response,
} from "express"

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware"

import {
  getCustomerTicket,
  listCustomerTickets,
  TicketNotFoundError,
} from "./ticket.service"

import {
  createTicketShareLink,
  getSharedTicket,
  SharedTicketNotFoundError,
} from "./share.service"

function getRouteParam(
  param: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(param)) {
    return param[0]
  }

  return param
}

export async function listCustomerTicketsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  try {
    const tickets =
      await listCustomerTickets(req.user.id)

    return res.status(200).json({
      tickets,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function getCustomerTicketController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const ticketId = getRouteParam(
    req.params.id,
  )

  if (!ticketId) {
    return res.status(400).json({
      message: "ID do ingresso não informado",
    })
  }

  try {
    const ticket =
      await getCustomerTicket(
        req.user.id,
        ticketId,
      )

    return res.status(200).json({
      ticket,
    })
  } catch (error) {
    if (error instanceof TicketNotFoundError) {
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

export async function createTicketShareController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const ticketId = getRouteParam(
    req.params.id,
  )

  if (!ticketId) {
    return res.status(400).json({
      message: "ID do ingresso não informado",
    })
  }

  try {
    const result =
      await createTicketShareLink(
        req.user.id,
        ticketId,
      )

    return res.status(200).json({
      message:
        "Link de compartilhamento gerado com sucesso",

      shareToken: result.shareToken,

      path: `/shared-tickets/${result.shareToken}`,
    })
  } catch (error) {
    if (
      error instanceof
      SharedTicketNotFoundError
    ) {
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

export async function getSharedTicketController(
  req: Request,
  res: Response,
) {
  const shareToken = getRouteParam(
    req.params.shareToken,
  )

  if (!shareToken) {
    return res.status(400).json({
      message:
        "Token de compartilhamento não informado",
    })
  }

  try {
    const ticket =
      await getSharedTicket(shareToken)

    return res.status(200).json({
      ticket,
    })
  } catch (error) {
    if (
      error instanceof
      SharedTicketNotFoundError
    ) {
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