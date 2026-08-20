import { z } from "zod"

export const createReservationSchema = z.object({
  eventId: z.string().uuid("Evento inválido"),

  quantity: z.coerce
    .number()
    .int()
    .min(1, "Selecione pelo menos 1 ingresso")
    .max(10, "Máximo de 10 ingressos por reserva"),
})

export type CreateReservationInput = z.infer<
  typeof createReservationSchema
>