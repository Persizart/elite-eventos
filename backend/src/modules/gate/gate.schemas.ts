import { z } from "zod"

export const validateTicketSchema = z
  .object({
    eventId: z.string().uuid("Evento inválido"),

    validationToken: z
      .string()
      .trim()
      .min(1)
      .optional(),

    manualCode: z
      .string()
      .trim()
      .min(1)
      .optional(),
  })
  .refine(
    (data) =>
      Boolean(data.validationToken) !==
      Boolean(data.manualCode),
    {
      message:
        "Informe o QR Code ou o código manual",
    },
  )

export type ValidateTicketInput = z.infer<
  typeof validateTicketSchema
>