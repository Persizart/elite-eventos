import {
  z,
} from "zod"

export const manageEventUpdateSchema =
  z.object({
    venue: z
      .string()
      .trim()
      .min(
        2,
        "Informe o local do evento.",
      )
      .max(150),

    city: z
      .string()
      .trim()
      .min(
        2,
        "Informe a cidade do evento.",
      )
      .max(120),

    eventDate: z.coerce
      .date()
      .refine(
        (value) =>
          value.getTime() >
          Date.now(),
        "A data do evento deve estar no futuro.",
      ),

    price: z.coerce
      .number()
      .positive(
        "O preço deve ser maior que zero.",
      ),

    capacity: z.coerce
      .number()
      .int()
      .positive(
        "A capacidade deve ser maior que zero.",
      ),
  })