import {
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
  registerCustomer,
} from "../../services/auth.service"

export function Register() {
  const navigate =
    useNavigate()

  const [
    name,
    setName,
  ] =
    useState("")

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
    confirmPassword,
    setConfirmPassword,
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

  async function handleSubmit(
    event: FormEvent,
  ) {
    event.preventDefault()

    setError("")

    if (
      password !==
      confirmPassword
    ) {
      setError(
        "As senhas não são iguais.",
      )

      return
    }

    setLoading(true)

    try {
      await registerCustomer(
        name,
        email,
        password,
      )

      navigate(
        "/events",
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
            "Não foi possível criar sua conta.",
        )
      } else {
        setError(
          "Não foi possível criar sua conta.",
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

      <section className="login-stage register-stage">
        <div className="login-card register-card">
          <div className="login-card__icon">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="8"
                r="4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <path
                d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="login-card__body">
            <h1>
              Crie sua conta
            </h1>

            <p>
              Cadastre-se para comprar
              ingressos e acompanhar
              seus eventos.
            </p>

            <form
              onSubmit={
                handleSubmit
              }
              className="login-form"
            >
              <div>
                <label
                  htmlFor="name"
                >
                  Nome
                </label>

                <input
                  id="name"
                  type="text"
                  placeholder="Digite seu nome"
                  value={name}
                  onChange={(
                    event,
                  ) =>
                    setName(
                      event.target
                        .value,
                    )
                  }
                  autoComplete="name"
                  minLength={2}
                  required
                />
              </div>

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
                  placeholder="Mínimo de 8 caracteres"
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
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                >
                  Confirmar senha
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Digite a senha novamente"
                  value={
                    confirmPassword
                  }
                  onChange={(
                    event,
                  ) =>
                    setConfirmPassword(
                      event.target
                        .value,
                    )
                  }
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              {error && (
                <div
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
                  ? "Criando conta..."
                  : "Criar conta"}
              </button>
            </form>

            <div className="login-register">
              <span>
                Já possui uma conta?
              </span>

              <Link to="/login">
                Entrar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}