import { Router } from "express"

import { authenticate } from "../../middlewares/auth.middleware"
import { authorizeRole } from "../../middlewares/role.middleware"

import { searchMoviesController } from "./catalog.controller"

const catalogRoutes = Router()

catalogRoutes.get(
  "/movies/search",
  authenticate,
  authorizeRole("ORGANIZER"),
  searchMoviesController,
)

export { catalogRoutes }