import type { Response } from "express"

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware"

import { createReservationSchema } from "./reservation.schemas"

import {
  createReservation,
  listCustomerReservations,
  ReservationEventNotFoundError,
  InsufficientCapacityError,
} from "./reservation.service"

export async function createReservationController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const parsed = createReservationSchema.safeParse(
    req.body,
  )

  if (!parsed.success) {
    return res.status(400).json({
      message: "Dados inválidos",
      errors: parsed.error.flatten().fieldErrors,
    })
  }

  try {
    const reservation = await createReservation(
      req.user.id,
      parsed.data,
    )

    return res.status(201).json({
      message: "Reserva criada com sucesso",
      reservation,
    })
  } catch (error) {
    if (
      error instanceof ReservationEventNotFoundError
    ) {
      return res.status(404).json({
        message: error.message,
      })
    }

    if (
      error instanceof InsufficientCapacityError
    ) {
      return res.status(409).json({
        message: error.message,
      })
    }

    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}

export async function listCustomerReservationsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  try {
    const reservations =
      await listCustomerReservations(req.user.id)

    return res.status(200).json({
      reservations,
    })
  } catch (error) {
    console.error(error)

    return res.status(500).json({
      message: "Erro interno do servidor",
    })
  }
}