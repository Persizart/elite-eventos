import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import {
  createTicketShareController,
  getCustomerTicketController,
  getSharedTicketController,
  listCustomerTicketsController,
} from "./ticket.controller"

const ticketRoutes = Router()

// Público: quem possui o link pode visualizar
ticketRoutes.get(
  "/shared/:shareToken",
  getSharedTicketController,
)

// Cliente autenticado
ticketRoutes.get(
  "/mine",
  authenticate,
  authorizeRole("CUSTOMER"),
  listCustomerTicketsController,
)

ticketRoutes.post(
  "/:id/share",
  authenticate,
  authorizeRole("CUSTOMER"),
  createTicketShareController,
)

ticketRoutes.get(
  "/:id",
  authenticate,
  authorizeRole("CUSTOMER"),
  getCustomerTicketController,
)

export { ticketRoutes }