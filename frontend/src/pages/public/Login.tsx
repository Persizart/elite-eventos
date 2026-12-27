import { useEffect, useState } from "react"

import type { FormEvent } from "react"

import axios from "axios"

import { Link, useNavigate } from "react-router-dom"

import { getStoredUser, login } from "../../services/auth.service"

import initial from "../../data/initial-events.json"
import { getEvents, type EventSummary } from "../../services/events.service"
import { FeaturedCarousel } from "../../components/events/FeaturedCarousel"
import "./Login.css"

function LoginEvents() {
  const [events, setEvents] = useState<EventSummary[]>(() =>
    initial.filter((e) => Date.parse(e.eventDate) > Date.now()),
  )
  useEffect(() => {
    let alive = true
    getEvents()
      .then((rows) => {
        if (alive) setEvents(rows)
      })
      .catch(() => {
        /* Keep the last public schedule available. */
      })
    return () => {
      alive = false
    }
  }, [])
  return <FeaturedCarousel events={events.filter((e) => e.posterUrl).slice(0, 6)} compact />
}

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
    <div className="login-page">
      <header className="login-topbar">
        <div className="login-topbar__inner">
          <Link to="/events" className="brand brand--large">
            <span className="brand__mark">P</span>

            <span className="brand__name">Persi Eventos</span>
          </Link>
          <Link to="/events">Explorar eventos</Link>
        </div>
      </header>

      <section className="login-stage">
        <div className="login-card">
          <div className="login-card__body">
            <h1>Entrar na sua conta</h1>

            <p>Acesse seus ingressos e acompanhe seus eventos.</p>

            <form onSubmit={handleSubmit} className="login-form">
              <div>
                <label htmlFor="email">E-mail</label>

                <input
                  id="email"
                  type="email"
                  placeholder="Digite seu e-mail"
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
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <div className="login-form__error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <div className="login-register">
              <span>Ainda não tem uma conta?</span>

              <Link to="/register">Criar conta</Link>
            </div>
          </div>
        </div>
        <LoginEvents />
      </section>
    </div>
  )
}
