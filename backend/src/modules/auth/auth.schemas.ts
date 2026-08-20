import { z } from "zod"

export const loginSchema = z.object({
  email: z
    .string()
    .email("E-mail inválido"),

  password: z
    .string()
    .min(
      1,
      "Senha obrigatória",
    ),
})

export const registerSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        "Nome deve ter pelo menos 2 caracteres",
      )
      .max(
        100,
        "Nome muito longo",
      ),

    email: z
      .string()
      .trim()
      .email(
        "E-mail inválido",
      )
      .transform(
        (value) =>
          value.toLowerCase(),
      ),

    password: z
      .string()
      .min(
        8,
        "A senha deve ter pelo menos 8 caracteres",
      )
      .max(
        72,
        "Senha muito longa",
      ),
  })

export type LoginInput =
  z.infer<
    typeof loginSchema
  >

export type RegisterInput =
  z.infer<
    typeof registerSchema
  >