import {
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
} from "node:crypto"

function getTicketSecret() {
  const secret = process.env.TICKET_SECRET

  if (!secret) {
    throw new Error("TICKET_SECRET não definida")
  }

  return secret
}

export function createValidationToken(
  ticketId: string,
) {
  const signature = createHmac(
    "sha256",
    getTicketSecret(),
  )
    .update(ticketId)
    .digest("base64url")

  return `${ticketId}.${signature}`
}

export function hashValidationToken(
  token: string,
) {
  return createHash("sha256")
    .update(token)
    .digest("hex")
}

export function generateManualCode() {
  const raw = randomBytes(8)
    .toString("hex")
    .toUpperCase()

  return [
    raw.slice(0, 4),
    raw.slice(4, 8),
    raw.slice(8, 12),
    raw.slice(12, 16),
  ].join("-")
}

export function generateTicketNumber() {
  return `ELT-${randomBytes(6)
    .toString("hex")
    .toUpperCase()}`
}

export function createTicketSecurityData() {
  const id = randomUUID()

  const validationToken =
    createValidationToken(id)

  const validationTokenHash =
    hashValidationToken(validationToken)

  return {
    id,
    ticketNumber: generateTicketNumber(),
    manualCode: generateManualCode(),
    validationTokenHash,
  }
}