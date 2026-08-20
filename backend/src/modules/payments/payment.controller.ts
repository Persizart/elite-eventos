import type { Response } from "express"

import type { AuthenticatedRequest } from "../../middlewares/auth.middleware"

import { paymentSchema } from "./payment.schemas"

import {
  processPayment,
  PaymentReservationNotFoundError,
  ReservationExpiredError,
  ReservationNotPayableError,
} from "./payment.service"

function getRouteParam(
  param: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(param)) {
    return param[0]
  }

  return param
}

export async function processPaymentController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res.status(401).json({
      message: "Usuário não autenticado",
    })
  }

  const reservationId = getRouteParam(
    req.params.id,
  )

  if (!reservationId) {
    return res.status(400).json({
      message: "ID da reserva não informado",
    })
  }

  const parsed = paymentSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      message: "Dados de pagamento inválidos",
      errors: parsed.error.flatten().fieldErrors,
    })
  }

  try {
    const result = await processPayment(
      req.user.id,
      reservationId,
      parsed.data,
    )

    if (!result.approved) {
      return res.status(402).json({
        message: "Pagamento recusado",
        payment: result.payment,
        ticketsIssued: 0,
      })
    }

    return res.status(200).json({
      message: "Pagamento aprovado",
      payment: result.payment,
      ticketsIssued: result.ticketsIssued,
    })
  } catch (error) {
    if (
      error instanceof
      PaymentReservationNotFoundError
    ) {
      return res.status(404).json({
        message: error.message,
      })
    }

    if (error instanceof ReservationExpiredError) {
      return res.status(410).json({
        message: error.message,
      })
    }

    if (
      error instanceof ReservationNotPayableError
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