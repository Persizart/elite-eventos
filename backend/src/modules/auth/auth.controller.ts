import type {
  Request,
  Response,
} from "express"

import type {
  AuthenticatedRequest,
} from "../../middlewares/auth.middleware"

import {
  loginSchema,
  registerSchema,
} from "./auth.schemas"

import {
  AuthError,
  getCurrentUser,
  login,
  registerCustomer,
} from "./auth.service"

function handleError(
  error: unknown,
  res: Response,
) {
  if (
    error instanceof AuthError
  ) {
    return res
      .status(
        error.statusCode,
      )
      .json({
        message:
          error.message,
      })
  }

  return res
    .status(500)
    .json({
      message:
        "Erro interno do servidor",
    })
}

export async function loginController(
  req: Request,
  res: Response,
) {
  const parsed =
    loginSchema.safeParse(
      req.body,
    )

  if (!parsed.success) {
    return res
      .status(400)
      .json({
        message:
          parsed.error
            .issues[0]
            ?.message ??
          "Dados inválidos",
      })
  }

  try {
    const result =
      await login(
        parsed.data,
      )

    return res
      .status(200)
      .json(result)
  } catch (error) {
    return handleError(
      error,
      res,
    )
  }
}

export async function registerController(
  req: Request,
  res: Response,
) {
  const parsed =
    registerSchema.safeParse(
      req.body,
    )

  if (!parsed.success) {
    return res
      .status(400)
      .json({
        message:
          parsed.error
            .issues[0]
            ?.message ??
          "Dados inválidos",
      })
  }

  try {
    const result =
      await registerCustomer(
        parsed.data,
      )

    return res
      .status(201)
      .json(result)
  } catch (error) {
    return handleError(
      error,
      res,
    )
  }
}

export async function meController(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado",
      })
  }

  try {
    const user =
      await getCurrentUser(
        req.user.id,
      )

    return res
      .status(200)
      .json({
        user,
      })
  } catch (error) {
    return handleError(
      error,
      res,
    )
  }
}