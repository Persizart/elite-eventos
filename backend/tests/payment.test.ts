import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { paymentSchema } from "../src/modules/payments/payment.schemas"
import { simulatePayment } from "../src/modules/payments/payment.simulator"

describe("pagamento simulado", () => {
  it("aprova um cartão válido que não termina em 0000", () => {
    assert.equal(simulatePayment("4242424242424242"), "APPROVED")
  })

  it("recusa o cenário documentado terminado em 0000", () => {
    assert.equal(simulatePayment("4000000000000000"), "DECLINED")
  })

  it("normaliza a máscara do cartão antes do serviço", () => {
    const result = paymentSchema.parse({ cardNumber: "4242 4242 4242 4242" })
    assert.equal(result.cardNumber, "4242424242424242")
  })

  it("rejeita números fora do tamanho permitido", () => {
    assert.equal(paymentSchema.safeParse({ cardNumber: "123" }).success, false)
  })
})
