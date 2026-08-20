import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import { validateTicketController } from "./gate.controller"

const gateRoutes = Router()

gateRoutes.post(
  "/validate",
  authenticate,
  authorizeRole("GATE"),
  validateTicketController,
)

export { gateRoutes }