import {
  useEffect,
  useState,
} from "react"

import type {
  FormEvent,
} from "react"

import axios from "axios"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import {
  getStoredUser,
  login,
} from "../../services/auth.service"

import "./Login.css"

function getRedirectPath(
  role?: string,
) {
  if (
    role === "ORGANIZER"
  ) {
    return "/organizer"
  }

  if (
    role === "CUSTOMER"
  ) {
    return "/events"
  }

  if (
    role === "GATE"
  ) {
    return "/gate"
  }

  return "/events"
}

export function Login() {
  const navigate =
    useNavigate()

  const [
    email,
    setEmail,
  ] =
    useState("")

  const [
    password,
    setPassword,
  ] =
    useState("")

  const [
    loading,
    setLoading,
  ] =
    useState(false)

  const [
    error,
    setError,
  ] =
    useState("")

  useEffect(() => {
    const user =
      getStoredUser()

    if (user) {
      navigate(
        getRedirectPath(
          user.role,
        ),
        {
          replace: true,
        },
      )
    }
  }, [navigate])

  async function handleSubmit(
    event: FormEvent,
  ) {
    event.preventDefault()

    setLoading(true)
    setError("")

    try {
      const result =
        await login(
          email,
          password,
        )

      navigate(
        getRedirectPath(
          result.user.role,
        ),
        {
          replace: true,
        },
      )
    } catch (error) {
      if (
        axios.isAxiosError(
          error,
        )
      ) {
        setError(
          error.response?.data
            ?.message ??
            "Não foi possível entrar.",
        )
      } else {
        setError(
          "Não foi possível entrar.",
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <header className="login-topbar">
        <div className="login-topbar__inner">
          <Link
            to="/events"
            className="brand brand--large"
          >
            <span className="brand__mark">
              E
            </span>

            <span className="brand__name">
              Elite Eventos
            </span>
          </Link>
        </div>
      </header>

      <section className="login-stage">
        <div className="login-card">
          <div className="login-card__icon">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 1 8 6 8-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="login-card__body">
            <h1>
              Entrar na sua conta
            </h1>

            <p>
              Use seu e-mail e senha
              para acessar o Elite
              Eventos.
            </p>

            <form
              onSubmit={
                handleSubmit
              }
              className="login-form"
            >
              <div>
                <label
                  htmlFor="email"
                >
                  E-mail
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Digite seu e-mail"
                  value={email}
                  onChange={(
                    event,
                  ) =>
                    setEmail(
                      event.target
                        .value,
                    )
                  }
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                >
                  Senha
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha"
                  value={
                    password
                  }
                  onChange={(
                    event,
                  ) =>
                    setPassword(
                      event.target
                        .value,
                    )
                  }
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <div
                  className="login-form__error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={
                  loading
                }
              >
                {loading
                  ? "Entrando..."
                  : "Continuar"}
              </button>
            </form>

            <div className="login-register">
              <span>
                Ainda não tem uma conta?
              </span>

              <Link to="/register">
                Cadastre-se
              </Link>
            </div>
          </div>

          <div className="login-card__footer">
            <span>
              Prefere voltar?
            </span>

            <Link to="/events">
              Ver eventos
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}