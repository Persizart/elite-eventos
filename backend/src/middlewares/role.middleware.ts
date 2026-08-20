import type { NextFunction, Response } from "express"
import type { AuthenticatedRequest } from "./auth.middleware"

type Role = "CUSTOMER" | "ORGANIZER" | "GATE"

export function authorizeRole(...allowedRoles: Role[]) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Usuário não autenticado",
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Acesso negado",
      })
    }

    return next()
  }
}