import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import {
  createReservationController,
  listCustomerReservationsController,
} from "./reservation.controller"

const reservationRoutes = Router()

reservationRoutes.get(
  "/mine",
  authenticate,
  authorizeRole("CUSTOMER"),
  listCustomerReservationsController,
)

reservationRoutes.post(
  "/",
  authenticate,
  authorizeRole("CUSTOMER"),
  createReservationController,
)

export { reservationRoutes }