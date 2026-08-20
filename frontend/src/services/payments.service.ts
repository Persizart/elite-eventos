import axios from "axios"

import { api } from "./api"

export interface PaymentResult {
  message: string

  payment: {
    id: string
    reservationId: string
    amount: string
    status: "APPROVED" | "DECLINED"
    createdAt: string
  }

  ticketsIssued: number
}

export async function processPayment(
  reservationId: string,
  cardNumber: string,
) {
  try {
    const response =
      await api.post<PaymentResult>(
        `/reservations/${reservationId}/payment`,
        {
          cardNumber,
        },
      )

    return response.data
  } catch (error) {
    if (
      axios.isAxiosError<PaymentResult>(error) &&
      error.response?.status === 402 &&
      error.response.data
    ) {
      return error.response.data
    }

    throw error
  }
}