import { z } from "zod"

export const paymentSchema = z.object({
  cardNumber: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine(
      (value) => value.length >= 13 && value.length <= 19,
      "Número do cartão inválido",
    ),
})

export type PaymentInput = z.infer<typeof paymentSchema>