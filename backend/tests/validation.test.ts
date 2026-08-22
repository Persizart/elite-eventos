import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { validateTicketSchema } from "../src/modules/gate/gate.schemas"
import { createReservationSchema } from "../src/modules/reservations/reservation.schemas"

const eventId = "28f47fd5-a45d-4b50-978f-d43a052eb8a7"

describe("validações de entrada críticas", () => {
  it("limita reservas a dez ingressos", () => {
    assert.equal(createReservationSchema.safeParse({ eventId, quantity: 10 }).success, true)
    assert.equal(createReservationSchema.safeParse({ eventId, quantity: 11 }).success, false)
  })

  it("exige exatamente um método de validação na portaria", () => {
    assert.equal(validateTicketSchema.safeParse({ eventId, manualCode: "ABC123" }).success, true)
    assert.equal(
      validateTicketSchema.safeParse({ eventId, validationToken: "token", manualCode: "ABC123" }).success,
      false,
    )
    assert.equal(validateTicketSchema.safeParse({ eventId }).success, false)
  })

  it("rejeita identificadores de evento inválidos", () => {
    assert.equal(createReservationSchema.safeParse({ eventId: "evento-1", quantity: 1 }).success, false)
  })
})
