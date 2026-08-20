import {
  api,
} from "./api"

export type UserRole =
  | "CUSTOMER"
  | "ORGANIZER"
  | "GATE"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

interface AuthResponse {
  token: string
  user: AuthUser
}

const TOKEN_KEY =
  "elite_eventos_token"

const USER_KEY =
  "elite_eventos_user"

function saveSession(
  data: AuthResponse,
) {
  localStorage.setItem(
    TOKEN_KEY,
    data.token,
  )

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(
      data.user,
    ),
  )
}

export async function login(
  email: string,
  password: string,
) {
  const response =
    await api.post<AuthResponse>(
      "/auth/login",
      {
        email,
        password,
      },
    )

  saveSession(
    response.data,
  )

  return response.data
}

export async function registerCustomer(
  name: string,
  email: string,
  password: string,
) {
  const response =
    await api.post<AuthResponse>(
      "/auth/register",
      {
        name,
        email,
        password,
      },
    )

  saveSession(
    response.data,
  )

  return response.data
}

export function logout() {
  localStorage.removeItem(
    TOKEN_KEY,
  )

  localStorage.removeItem(
    USER_KEY,
  )
}

export function getStoredUser():
  AuthUser | null {
  const storedUser =
    localStorage.getItem(
      USER_KEY,
    )

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(
      storedUser,
    ) as AuthUser
  } catch {
    logout()

    return null
  }
}