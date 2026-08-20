import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import { processPaymentController } from "./payment.controller"

const paymentRoutes = Router()

paymentRoutes.post(
  "/:id/payment",
  authenticate,
  authorizeRole("CUSTOMER"),
  processPaymentController,
)

export { paymentRoutes }