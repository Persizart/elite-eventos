import { api } from "./api"

export interface Reservation {
  id: string
  quantity: number
  unitPrice: string
  totalPrice: string
  status: string
  expiresAt: string | null

  event: {
    id: string
    title: string
    posterUrl: string | null
    venue: string
    city: string
    eventDate: string
  }
}

export async function createReservation(
  eventId: string,
  quantity: number,
) {
  const response = await api.post<{
    message: string
    reservation: Reservation
  }>("/reservations", {
    eventId,
    quantity,
  })

  return response.data.reservation
}