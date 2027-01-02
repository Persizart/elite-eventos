import { useEffect, useState } from "react"

import type { FormEvent } from "react"

import axios from "axios"

import { AccountLayout } from "./AccountLayout"
import { useNavigate } from "react-router-dom"

import { getStoredUser, login } from "../../services/auth.service"

function getRedirectPath(role?: string) {
  if (role === "ORGANIZER") {
    return "/organizer"
  }

  if (role === "CUSTOMER") {
    return "/events"
  }

  if (role === "GATE") {
    return "/gate"
  }

  return "/events"
}

export function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")

  const [password, setPassword] = useState("")

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState("")

  useEffect(() => {
    const user = getStoredUser()

    if (user) {
      navigate(getRedirectPath(user.role), {
        replace: true,
      })
    }
  }, [navigate])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    setLoading(true)
    setError("")

    try {
      const result = await login(email, password)

      navigate(getRedirectPath(result.user.role), {
        replace: true,
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message ?? "Não foi possível entrar.")
      } else {
        setError("Não foi possível entrar.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AccountLayout>
      <form onSubmit={handleSubmit} className="account-form">
        <div>
          <label htmlFor="email">E-mail</label>

          <input
            id="email"
            type="email"
            placeholder="*E-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password">Senha</label>

          <input
            id="password"
            type="password"
            placeholder="*Senha"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error && <div role="alert">{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </AccountLayout>
  )
}
