export type SimulatedPaymentResult =
  | "APPROVED"
  | "DECLINED"

export function simulatePayment(
  cardNumber: string,
): SimulatedPaymentResult {
  if (cardNumber.endsWith("0000")) {
    return "DECLINED"
  }

  return "APPROVED"
}