import type { Response } from "express"

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware"

import { validateTicketSchema } from "./gate.schemas"

import {
  GateEventNotFoundError,
  validateTicket,
} from "./gate.service"

export async function validateTicketController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const parsed =
    validateTicketSchema.safeParse(
      req.body,
    )

  if (!parsed.success) {
    return res.status(400).json({
      message: "Dados inválidos",
      errors: parsed.error.flatten().fieldErrors,
    })
  }

  try {
    const result = await validateTicket(
      req.user.id,
      parsed.data,
    )

    return res.status(200).json(result)
  } catch (error) {
    if (
      error instanceof
      GateEventNotFoundError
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