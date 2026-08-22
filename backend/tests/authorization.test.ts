import assert from "node:assert/strict"
import { describe, it } from "node:test"
import type { NextFunction, Response } from "express"

import type { AuthenticatedRequest } from "../src/middlewares/auth.middleware"
import { authorizeRole } from "../src/middlewares/role.middleware"

function responseRecorder() {
  const state = { status: 200, body: undefined as unknown }
  const response = {
    status(value: number) {
      state.status = value
      return response
    },
    json(value: unknown) {
      state.body = value
      return response
    },
  } as unknown as Response
  return { response, state }
}

describe("autorização por perfil", () => {
  it("rejeita requisições sem usuário autenticado", () => {
    const { response, state } = responseRecorder()
    authorizeRole("ORGANIZER")({} as AuthenticatedRequest, response, (() => undefined) as NextFunction)
    assert.equal(state.status, 401)
  })

  it("rejeita um perfil diferente do exigido", () => {
    const { response, state } = responseRecorder()
    const request = { user: { id: "user-1", role: "CUSTOMER" } } as AuthenticatedRequest
    authorizeRole("ORGANIZER")(request, response, (() => undefined) as NextFunction)
    assert.equal(state.status, 403)
  })

  it("libera o perfil autorizado", () => {
    const { response } = responseRecorder()
    const request = { user: { id: "user-1", role: "GATE" } } as AuthenticatedRequest
    let called = false
    authorizeRole("GATE")(request, response, (() => {
      called = true
    }) as NextFunction)
    assert.equal(called, true)
  })
})
