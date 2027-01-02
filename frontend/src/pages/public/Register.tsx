import { useState } from "react"

import type { FormEvent } from "react"

import axios from "axios"

import { AccountLayout } from "./AccountLayout"
import { useNavigate } from "react-router-dom"

import { registerCustomer } from "../../services/auth.service"

export function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState("")

  const [email, setEmail] = useState("")

  const [password, setPassword] = useState("")

  const [confirmPassword, setConfirmPassword] = useState("")

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState("")

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    setError("")

    if (password !== confirmPassword) {
      setError("As senhas não são iguais.")

      return
    }

    setLoading(true)

    try {
      await registerCustomer(name, email, password)

      navigate("/events", {
        replace: true,
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(error.response?.data?.message ?? "Não foi possível criar sua conta.")
      } else {
        setError("Não foi possível criar sua conta.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AccountLayout register>
      <form onSubmit={handleSubmit} className="account-form">
        <div>
          <label htmlFor="name">Nome</label>

          <input
            id="name"
            type="text"
            placeholder="*Nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            minLength={2}
            required
          />
        </div>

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
            placeholder="*Senha (mínimo de 8 caracteres)"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>

        <div>
          <label htmlFor="confirmPassword">Confirmar senha</label>

          <input
            id="confirmPassword"
            type="password"
            placeholder="*Confirmar senha"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>

        {error && <div role="alert">{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
    </AccountLayout>
  )
}
