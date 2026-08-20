import {
  Router,
} from "express"

import {
  authenticate,
} from "../../middlewares/auth.middleware"

import {
  authorizeRole,
} from "../../middlewares/role.middleware"

import {
  cancelManagedEventController,
  deleteManagedDraftController,
  updateManagedEventController,
} from "./event-management.controller"

const eventManagementRoutes =
  Router()

eventManagementRoutes.patch(
  "/:id/manage",
  authenticate,
  authorizeRole("ORGANIZER"),
  updateManagedEventController,
)

eventManagementRoutes.patch(
  "/:id/cancel",
  authenticate,
  authorizeRole("ORGANIZER"),
  cancelManagedEventController,
)

eventManagementRoutes.delete(
  "/:id/manage",
  authenticate,
  authorizeRole("ORGANIZER"),
  deleteManagedDraftController,
)

export {
  eventManagementRoutes,
}