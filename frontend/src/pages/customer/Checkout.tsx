import {
  useEffect,
  useState,
} from "react"

import type {
  FormEvent,
} from "react"

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom"

import axios from "axios"

import {
  getEventById,
} from "../../services/events.service"

import type {
  EventDetails,
} from "../../services/events.service"

import {
  createReservation,
} from "../../services/reservations.service"

import type {
  Reservation,
} from "../../services/reservations.service"

import {
  processPayment,
} from "../../services/payments.service"

import type {
  PaymentResult,
} from "../../services/payments.service"

import {
  getStoredUser,
} from "../../services/auth.service"

import "./Checkout.css"

function getHighQualityImage(
  url: string | null,
) {
  if (!url) {
    return null
  }

  if (
    url.includes(
      "image.tmdb.org/t/p/",
    )
  ) {
    return url.replace(
      /\/t\/p\/[^/]+\//,
      "/t/p/original/",
    )
  }

  return url
}

function formatPrice(
  value: string | number,
) {
  return Number(
    value,
  ).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    },
  )
}

function formatDate(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  ).format(
    new Date(value),
  )
}

function formatTime(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(
    new Date(value),
  )
}

export function Checkout() {
  const { id } =
    useParams()

  const navigate =
    useNavigate()

  const user =
    getStoredUser()

  const [
    event,
    setEvent,
  ] =
    useState<EventDetails | null>(
      null,
    )

  const [
    quantity,
    setQuantity,
  ] =
    useState(1)

  const [
    reservation,
    setReservation,
  ] =
    useState<Reservation | null>(
      null,
    )

  const [
    cardNumber,
    setCardNumber,
  ] =
    useState("")

  const [
    paymentResult,
    setPaymentResult,
  ] =
    useState<PaymentResult | null>(
      null,
    )

  const [
    loading,
    setLoading,
  ] =
    useState(true)

  const [
    processing,
    setProcessing,
  ] =
    useState(false)

  const [
    error,
    setError,
  ] =
    useState("")

  useEffect(() => {
    if (!id) {
      navigate("/events")
      return
    }

    const currentUser =
      getStoredUser()

    if (
      !currentUser ||
      currentUser.role !==
        "CUSTOMER"
    ) {
      const returnTo =
        encodeURIComponent(
          `/checkout/${id}`,
        )

      navigate(
        `/login?returnTo=${returnTo}`,
      )

      return
    }

    async function loadEvent() {
      try {
        const result =
          await getEventById(
            id!,
          )

        setEvent(result)
      } catch {
        setError(
          "Não foi possível carregar o evento.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadEvent()
  }, [id, navigate])

  async function handleReserve() {
    if (!event) {
      return
    }

    setProcessing(true)
    setError("")

    try {
      const result =
        await createReservation(
          event.id,
          quantity,
        )

      setReservation(result)
    } catch (error) {
      if (
        axios.isAxiosError(
          error,
        )
      ) {
        setError(
          error.response?.data
            ?.message ??
            "Não foi possível criar a reserva.",
        )
      } else {
        setError(
          "Não foi possível criar a reserva.",
        )
      }
    } finally {
      setProcessing(false)
    }
  }

  async function handlePayment(
    formEvent: FormEvent,
  ) {
    formEvent.preventDefault()

    if (!reservation) {
      return
    }

    setProcessing(true)
    setError("")

    try {
      const result =
        await processPayment(
          reservation.id,
          cardNumber,
        )

      setPaymentResult(result)
    } catch (error) {
      if (
        axios.isAxiosError(
          error,
        )
      ) {
        setError(
          error.response?.data
            ?.message ??
            "Não foi possível processar o pagamento.",
        )
      } else {
        setError(
          "Não foi possível processar o pagamento.",
        )
      }
    } finally {
      setProcessing(false)
    }
  }

  function retryAfterDecline() {
    setPaymentResult(null)
    setReservation(null)
    setCardNumber("")
  }

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="checkout-loading">
          Carregando checkout...
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="checkout-page">
        <div className="checkout-state-card">
          <h1>
            Evento não encontrado
          </h1>

          <p>
            {error ||
              "Não foi possível encontrar este evento."}
          </p>

          <Link
            to="/events"
            className="checkout-primary-link"
          >
            Voltar aos eventos
          </Link>
        </div>
      </div>
    )
  }

  const image =
    getHighQualityImage(
      event.posterUrl,
    )

  const currentQuantity =
    reservation?.quantity ??
    quantity

  const currentTotal =
    reservation
      ? Number(
          reservation.totalPrice,
        )
      : Number(
          event.price,
        ) * quantity

  if (
    paymentResult?.payment
      .status === "APPROVED"
  ) {
    return (
      <div className="checkout-page">
        <header className="checkout-topbar">
          <div className="checkout-topbar__inner">
            <Link
              to="/events"
              className="checkout-brand"
            >
              <span className="checkout-brand__mark">
                E
              </span>

              <span>
                Elite Eventos
              </span>
            </Link>
          </div>
        </header>

        <main className="checkout-result">
          <div className="checkout-result__icon is-approved">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </div>

          <h1>
            Pagamento aprovado
          </h1>

          <p>
            Sua compra foi concluída
            com sucesso.
          </p>

          <strong>
            {
              paymentResult.ticketsIssued
            }{" "}
            ingresso(s) emitido(s)
          </strong>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/my-tickets",
              )
            }
          >
            Ver meus ingressos
          </button>
        </main>
      </div>
    )
  }

  if (
    paymentResult?.payment
      .status === "DECLINED"
  ) {
    return (
      <div className="checkout-page">
        <header className="checkout-topbar">
          <div className="checkout-topbar__inner">
            <Link
              to="/events"
              className="checkout-brand"
            >
              <span className="checkout-brand__mark">
                E
              </span>

              <span>
                Elite Eventos
              </span>
            </Link>
          </div>
        </header>

        <main className="checkout-result">
          <div className="checkout-result__icon is-declined">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </div>

          <h1>
            Pagamento recusado
          </h1>

          <p>
            Nenhuma cobrança foi
            realizada. Os ingressos
            voltaram para a
            disponibilidade do
            evento.
          </p>

          <button
            type="button"
            onClick={
              retryAfterDecline
            }
          >
            Tentar novamente
          </button>

          <Link
            to={`/events/${event.id}`}
          >
            Voltar ao evento
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <header className="checkout-topbar">
        <div className="checkout-topbar__inner">
          <Link
            to="/events"
            className="checkout-brand"
          >
            <span className="checkout-brand__mark">
              E
            </span>

            <span>
              Elite Eventos
            </span>
          </Link>

          <Link
            to={`/events/${event.id}`}
            className="checkout-back"
          >
            Voltar ao evento
          </Link>
        </div>
      </header>

      <main className="checkout-layout">
        <div className="checkout-main-column">
          <section className="checkout-section-card">
            <div className="checkout-section-title">
              <span className="checkout-step is-complete">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </span>

              <h2>
                Recebimento do
                ingresso
              </h2>
            </div>

            <div className="checkout-customer">
              <strong>
                {user?.name ??
                  "Cliente"}
              </strong>

              <span>
                {user?.email}
              </span>

              <p>
                O ingresso ficará
                disponível na sua
                conta após a
                confirmação do
                pagamento.
              </p>
            </div>
          </section>

          <section className="checkout-section-card">
            <div className="checkout-section-title">
              <span className="checkout-step">
                2
              </span>

              <h2>
                Seus ingressos
              </h2>
            </div>

            <div className="checkout-event-selection">
              <div className="checkout-event-poster">
                {image ? (
                  <img
                    src={image}
                    alt={
                      event.title
                    }
                  />
                ) : (
                  <div className="checkout-event-poster__empty">
                    E
                  </div>
                )}
              </div>

              <div className="checkout-event-information">
                <h3>
                  {event.title}
                </h3>

                <div className="checkout-event-meta">
                  <div>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="16"
                        rx="2"
                      />

                      <path d="M8 3v4M16 3v4M3 10h18" />
                    </svg>

                    <span>
                      {formatDate(
                        event.eventDate,
                      )}
                      {" • "}
                      {formatTime(
                        event.eventDate,
                      )}
                    </span>
                  </div>

                  <div>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />

                      <circle
                        cx="12"
                        cy="10"
                        r="2.5"
                      />
                    </svg>

                    <span>
                      {event.venue} ·{" "}
                      {event.city}
                    </span>
                  </div>
                </div>

                {!reservation && (
                  <div className="checkout-quantity-area">
                    <span>
                      Quantidade
                    </span>

                    <div className="checkout-quantity-control">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            (
                              current,
                            ) =>
                              Math.max(
                                1,
                                current -
                                  1,
                              ),
                          )
                        }
                        disabled={
                          quantity <=
                            1 ||
                          processing
                        }
                      >
                        −
                      </button>

                      <strong>
                        {quantity}
                      </strong>

                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            (
                              current,
                            ) =>
                              Math.min(
                                10,
                                event.availableCapacity,
                                current +
                                  1,
                              ),
                          )
                        }
                        disabled={
                          quantity >=
                            10 ||
                          quantity >=
                            event.availableCapacity ||
                          processing
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                {reservation && (
                  <div className="checkout-reservation-confirmed">
                    <span>
                      Reserva criada
                    </span>

                    <strong>
                      {
                        reservation.quantity
                      }{" "}
                      ingresso(s)
                    </strong>
                  </div>
                )}
              </div>
            </div>

            <div className="checkout-ticket-price-row">
              <div>
                <span>
                  Valor unitário
                </span>

                <strong>
                  {formatPrice(
                    event.price,
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Disponíveis
                </span>

                <strong>
                  {
                    event.availableCapacity
                  }
                </strong>
              </div>
            </div>

            {!reservation && (
              <button
                type="button"
                className="checkout-reserve-button"
                onClick={
                  handleReserve
                }
                disabled={
                  processing ||
                  event.availableCapacity <=
                    0
                }
              >
                {processing
                  ? "Reservando..."
                  : "Continuar para pagamento"}
              </button>
            )}
          </section>

          <section
            className={
              reservation
                ? "checkout-section-card checkout-payment-card"
                : "checkout-section-card checkout-payment-card is-disabled"
            }
          >
            <div className="checkout-section-title">
              <span className="checkout-step">
                3
              </span>

              <h2>
                Pagamento
              </h2>
            </div>

            {!reservation && (
              <p className="checkout-payment-locked">
                Reserve seus
                ingressos para
                continuar com o
                pagamento.
              </p>
            )}

            {reservation && (
              <>
                <div className="checkout-reservation-note">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                    />

                    <path d="M12 7v5l3 2" />
                  </svg>

                  <span>
                    Sua reserva ficará
                    disponível por
                    aproximadamente
                    10 minutos.
                  </span>
                </div>

                <form
                  className="checkout-payment-form"
                  onSubmit={
                    handlePayment
                  }
                >
                  <label
                    htmlFor="cardNumber"
                  >
                    Número do cartão
                  </label>

                  <div className="checkout-card-input">
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="14"
                        rx="2"
                      />

                      <path d="M3 9h18M7 15h4" />
                    </svg>

                    <input
                      id="cardNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="0000 0000 0000 0000"
                      value={
                        cardNumber
                      }
                      onChange={(
                        inputEvent,
                      ) =>
                        setCardNumber(
                          inputEvent
                            .target
                            .value,
                        )
                      }
                      required
                    />
                  </div>

                  <p className="checkout-demo-message">
                    Pagamento simulado
                    para demonstração.
                    Nenhum dado de
                    cartão é
                    armazenado.
                  </p>

                  <details className="checkout-test-cards">
                    <summary>
                      Cartões de teste
                    </summary>

                    <div>
                      <span>
                        Aprovação
                      </span>

                      <strong>
                        4111 1111 1111
                        1111
                      </strong>
                    </div>

                    <div>
                      <span>
                        Recusa
                      </span>

                      <strong>
                        4000 0000 0000
                        0000
                      </strong>
                    </div>
                  </details>

                  {error && (
                    <div
                      className="checkout-error"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="checkout-pay-button"
                    disabled={
                      processing ||
                      !cardNumber.trim()
                    }
                  >
                    {processing
                      ? "Processando..."
                      : `Pagar ${formatPrice(
                          reservation.totalPrice,
                        )}`}
                  </button>
                </form>
              </>
            )}
          </section>

          {!reservation &&
            error && (
              <div
                className="checkout-error"
                role="alert"
              >
                {error}
              </div>
            )}
        </div>

        <aside className="checkout-summary-column">
          <div className="checkout-event-summary">
            <div className="checkout-event-summary__image">
              {image ? (
                <img
                  src={image}
                  alt={
                    event.title
                  }
                />
              ) : (
                <div>
                  E
                </div>
              )}
            </div>

            <div>
              <strong>
                {event.title}
              </strong>

              <span>
                {event.venue}
              </span>
            </div>
          </div>

          <div className="checkout-summary-card">
            <h2>
              Resumo do pedido
            </h2>

            <div className="checkout-summary-date">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="16"
                  rx="2"
                />

                <path d="M8 3v4M16 3v4M3 10h18" />
              </svg>

              <span>
                {formatDate(
                  event.eventDate,
                )}
                {" • "}
                {formatTime(
                  event.eventDate,
                )}
              </span>
            </div>

            <div className="checkout-summary-row">
              <div>
                <strong>
                  {currentQuantity}{" "}
                  {currentQuantity ===
                  1
                    ? "ingresso"
                    : "ingressos"}
                </strong>

                <span>
                  {formatPrice(
                    event.price,
                  )}{" "}
                  cada
                </span>
              </div>

              <strong>
                {formatPrice(
                  currentTotal,
                )}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <div>
                <strong>
                  Forma de entrega
                </strong>

                <span>
                  Disponível em Meus
                  ingressos
                </span>
              </div>

              <strong>
                R$ 0,00
              </strong>
            </div>

            <div className="checkout-summary-total">
              <div>
                <strong>
                  Total
                </strong>

                <span>
                  {currentQuantity}{" "}
                  {currentQuantity ===
                  1
                    ? "item"
                    : "itens"}
                </span>
              </div>

              <strong>
                {formatPrice(
                  currentTotal,
                )}
              </strong>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}