import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import {
  createEventController,
  listOrganizerEventsController,
  updateEventController,
  publishEventController,
  listPublicEventsController,
  getPublicEventController,
} from "./event.controller"

const eventRoutes = Router()

// Rotas públicas
eventRoutes.get(
  "/",
  listPublicEventsController,
)

eventRoutes.get(
  "/mine",
  authenticate,
  authorizeRole("ORGANIZER"),
  listOrganizerEventsController,
)

// Rotas do organizador
eventRoutes.post(
  "/",
  authenticate,
  authorizeRole("ORGANIZER"),
  createEventController,
)

eventRoutes.patch(
  "/:id",
  authenticate,
  authorizeRole("ORGANIZER"),
  updateEventController,
)

eventRoutes.patch(
  "/:id/publish",
  authenticate,
  authorizeRole("ORGANIZER"),
  publishEventController,
)

// Deixe esta rota por último
eventRoutes.get(
  "/:id",
  getPublicEventController,
)

export { eventRoutes }