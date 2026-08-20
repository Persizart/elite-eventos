import {
  PaymentStatus,
  ReservationStatus,
} from "../../generated/prisma/client"

import { prisma } from "../../lib/prisma"

import {
  createTicketSecurityData,
} from "../../lib/ticket-security"

import type { PaymentInput } from "./payment.schemas"

import {
  simulatePayment,
} from "./payment.simulator"

export class PaymentReservationNotFoundError extends Error {
  constructor() {
    super("Reserva não encontrada")
    this.name =
      "PaymentReservationNotFoundError"
  }
}

export class ReservationNotPayableError extends Error {
  constructor() {
    super(
      "Esta reserva não está disponível para pagamento",
    )

    this.name =
      "ReservationNotPayableError"
  }
}

export class ReservationExpiredError extends Error {
  constructor() {
    super("A reserva expirou")
    this.name =
      "ReservationExpiredError"
  }
}

type PaymentTransactionResult =
  | {
      kind: "approved"
      payment: unknown
      ticketsIssued: number
    }
  | {
      kind: "declined"
      payment: unknown
    }
  | {
      kind: "expired"
    }
  | {
      kind: "not-payable"
    }

export async function processPayment(
  customerId: string,
  reservationId: string,
  input: PaymentInput,
) {
  const reservation =
    await prisma.reservation.findFirst({
      where: {
        id: reservationId,
        customerId,
      },
    })

  if (!reservation) {
    throw new PaymentReservationNotFoundError()
  }

  if (
    reservation.status !==
    ReservationStatus.PENDING
  ) {
    throw new ReservationNotPayableError()
  }

  const paymentResult =
    simulatePayment(input.cardNumber)

  const result =
    await prisma.$transaction<PaymentTransactionResult>(
      async (tx) => {
        const currentReservation =
          await tx.reservation.findUnique({
            where: {
              id: reservationId,
            },
          })

        if (
          !currentReservation ||
          currentReservation.customerId !==
            customerId
        ) {
          return {
            kind: "not-payable",
          }
        }

        if (
          currentReservation.status !==
          ReservationStatus.PENDING
        ) {
          return {
            kind: "not-payable",
          }
        }

        const now = new Date()

        if (
          currentReservation.expiresAt &&
          currentReservation.expiresAt <= now
        ) {
          const expired =
            await tx.reservation.updateMany({
              where: {
                id: currentReservation.id,
                status:
                  ReservationStatus.PENDING,
              },

              data: {
                status:
                  ReservationStatus.EXPIRED,
              },
            })

          if (expired.count === 1) {
            await tx.event.update({
              where: {
                id:
                  currentReservation.eventId,
              },

              data: {
                availableCapacity: {
                  increment:
                    currentReservation.quantity,
                },
              },
            })
          }

          return {
            kind: "expired",
          }
        }

        if (
          paymentResult === "DECLINED"
        ) {
          const failed =
            await tx.reservation.updateMany({
              where: {
                id: currentReservation.id,
                status:
                  ReservationStatus.PENDING,
              },

              data: {
                status:
                  ReservationStatus.PAYMENT_FAILED,
              },
            })

          if (failed.count !== 1) {
            return {
              kind: "not-payable",
            }
          }

          await tx.event.update({
            where: {
              id:
                currentReservation.eventId,
            },

            data: {
              availableCapacity: {
                increment:
                  currentReservation.quantity,
              },
            },
          })

          const payment =
            await tx.payment.create({
              data: {
                reservationId:
                  currentReservation.id,

                amount:
                  currentReservation.totalPrice,

                status:
                  PaymentStatus.DECLINED,
              },
            })

          return {
            kind: "declined",
            payment,
          }
        }

        const paid =
          await tx.reservation.updateMany({
            where: {
              id: currentReservation.id,

              status:
                ReservationStatus.PENDING,
            },

            data: {
              status:
                ReservationStatus.PAID,
            },
          })

        if (paid.count !== 1) {
          return {
            kind: "not-payable",
          }
        }

        const payment =
          await tx.payment.create({
            data: {
              reservationId:
                currentReservation.id,

              amount:
                currentReservation.totalPrice,

              status:
                PaymentStatus.APPROVED,
            },
          })

        const ticketData = Array.from(
          {
            length:
              currentReservation.quantity,
          },

          () => {
            const security =
              createTicketSecurityData()

            return {
              id: security.id,

              reservationId:
                currentReservation.id,

              eventId:
                currentReservation.eventId,

              ownerId:
                currentReservation.customerId,

              ticketNumber:
                security.ticketNumber,

              validationTokenHash:
                security.validationTokenHash,

              manualCode:
                security.manualCode,
            }
          },
        )

        await tx.ticket.createMany({
          data: ticketData,
        })

        return {
          kind: "approved",
          payment,

          ticketsIssued:
            ticketData.length,
        }
      },
    )

  if (result.kind === "expired") {
    throw new ReservationExpiredError()
  }

  if (
    result.kind === "not-payable"
  ) {
    throw new ReservationNotPayableError()
  }

  if (
    result.kind === "declined"
  ) {
    return {
      approved: false,
      payment: result.payment,
      ticketsIssued: 0,
    }
  }

  return {
    approved: true,
    payment: result.payment,
    ticketsIssued:
      result.ticketsIssued,
  }
}