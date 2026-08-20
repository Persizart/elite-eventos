import { z } from "zod"

export const createEventSchema = z.object({
  externalId: z.string().min(1),

  venue: z.string().trim().min(3, "Local inválido"),
  city: z.string().trim().min(2, "Cidade inválida"),

  eventDate: z.coerce.date(),

  price: z.coerce
    .number()
    .positive("O preço deve ser maior que zero"),

  capacity: z.coerce
    .number()
    .int()
    .positive("A capacidade deve ser maior que zero"),
})

export const updateEventSchema = z
  .object({
    venue: z.string().trim().min(3, "Local inválido").optional(),
    city: z.string().trim().min(2, "Cidade inválida").optional(),

    eventDate: z.coerce.date().optional(),

    price: z.coerce
      .number()
      .positive("O preço deve ser maior que zero")
      .optional(),

    capacity: z.coerce
      .number()
      .int()
      .positive("A capacidade deve ser maior que zero")
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Informe pelo menos um campo para alterar",
  )

export const publicEventSearchSchema = z.object({
  q: z.string().trim().optional(),
})

export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>
export type PublicEventSearchInput = z.infer<
  typeof publicEventSearchSchema
>