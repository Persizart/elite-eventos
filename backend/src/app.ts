import express from "express"
import cors from "cors"

import { authRoutes } from "./modules/auth/auth.routes"
import { catalogRoutes } from "./modules/catalog/catalog.routes"
import { eventRoutes } from "./modules/events/event.routes"
import { eventManagementRoutes } from "./modules/events/event-management.routes"
import { reservationRoutes } from "./modules/reservations/reservation.routes"
import { paymentRoutes } from "./modules/payments/payment.routes"
import { ticketRoutes } from "./modules/tickets/ticket.routes"
import { gateRoutes } from "./modules/gate/gate.routes"

const app = express()
app.use(cors())
app.use(express.json())

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    service: "elite-eventos-api",
  })
})

app.use("/api/auth", authRoutes)
app.use("/api/catalog", catalogRoutes)
app.use("/api/events", eventManagementRoutes)
app.use("/api/events", eventRoutes)
app.use("/api/reservations", reservationRoutes)
app.use("/api/reservations", paymentRoutes)
app.use("/api/tickets", ticketRoutes)
app.use("/api/gate", gateRoutes)

export { app }
