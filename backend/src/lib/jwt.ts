import jwt from "jsonwebtoken"

export interface AuthTokenPayload {
  sub: string
  role: "CUSTOMER" | "ORGANIZER" | "GATE"
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error("JWT_SECRET não definida")
  }

  return secret
}

export function generateAccessToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: "8h",
  })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, getJwtSecret()) as AuthTokenPayload
}
