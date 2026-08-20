import {
  Router,
} from "express"

import {
  authenticate,
} from "../../middlewares/auth.middleware"

import {
  loginController,
  meController,
  registerController,
} from "./auth.controller"

const authRoutes =
  Router()

authRoutes.post(
  "/login",
  loginController,
)

authRoutes.post(
  "/register",
  registerController,
)

authRoutes.get(
  "/me",
  authenticate,
  meController,
)

export {
  authRoutes,
}