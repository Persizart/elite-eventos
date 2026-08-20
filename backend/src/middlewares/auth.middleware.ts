import type {
  NextFunction,
  Request,
  Response,
} from "express"

import {
  verifyAccessToken,
} from "../lib/jwt"

export interface AuthenticatedRequest
  extends Request {
  user?: {
    id: string
    role:
      | "CUSTOMER"
      | "ORGANIZER"
      | "GATE"
  }
}

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader =
    req.headers.authorization

  if (!authHeader) {
    return res
      .status(401)
      .json({
        message:
          "Token não informado",
      })
  }

  const [type, token] =
    authHeader.split(" ")

  if (
    type !== "Bearer" ||
    !token
  ) {
    return res
      .status(401)
      .json({
        message:
          "Token inválido",
      })
  }

  try {
    const payload =
      verifyAccessToken(token)

    req.user = {
      id: payload.sub,
      role: payload.role,
    }

    return next()
  } catch {
    return res
      .status(401)
      .json({
        message:
          "Token inválido ou expirado",
      })
  }
}