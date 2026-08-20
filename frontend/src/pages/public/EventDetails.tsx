import {
  useEffect,
  useState,
} from "react"

import type {
  CSSProperties,
} from "react"

import {
  Link,
  useParams,
} from "react-router-dom"

import {
  SiteHeader,
} from "../../components/layout/SiteHeader"

import {
  getEventById,
} from "../../services/events.service"

import type {
  EventDetails as EventDetailsType,
} from "../../services/events.service"

import {
  getStoredUser,
} from "../../services/auth.service"

import "./EventDetails.css"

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

function formatFullDate(
  value: string,
) {
  const date =
    new Date(value)

  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  ).format(date)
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

function formatShortWeekday(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      weekday: "long",
    },
  )
    .format(
      new Date(value),
    )
    .toUpperCase()
}

function formatDayMonth(
  value: string,
) {
  const date =
    new Date(value)

  const day =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        day: "2-digit",
      },
    ).format(date)

  const month =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        month: "short",
      },
    )
      .format(date)
      .replace(".", "")
      .toUpperCase()

  return `${day} ${month}`
}

function formatPrice(
  value: string,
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

export function EventDetails() {
  const { id } =
    useParams()

  const [
    event,
    setEvent,
  ] =
    useState<EventDetailsType | null>(
      null,
    )

  const [
    loading,
    setLoading,
  ] =
    useState(true)

  const [
    error,
    setError,
  ] =
    useState("")

  const [
    copied,
    setCopied,
  ] =
    useState(false)

  const user =
    getStoredUser()

  const isOrganizer =
    user?.role ===
    "ORGANIZER"

  useEffect(() => {
    if (!id) {
      setError(
        "Evento não encontrado.",
      )

      setLoading(false)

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
  }, [id])

  async function handleShare() {
    if (!event) {
      return
    }

    try {
      if (
        navigator.share
      ) {
        await navigator.share(
          {
            title:
              event.title,
            url:
              window
                .location
                .href,
          },
        )

        return
      }

      await navigator
        .clipboard
        .writeText(
          window
            .location
            .href,
        )

      setCopied(true)

      window.setTimeout(
        () => {
          setCopied(
            false,
          )
        },
        1800,
      )
    } catch {
      return
    }
  }

  if (loading) {
    return (
      <div className="event-detail-shell">
        <SiteHeader />

        <main className="event-detail-state">
          <div className="event-detail-state__box">
            Carregando evento...
          </div>
        </main>
      </div>
    )
  }

  if (
    error ||
    !event
  ) {
    return (
      <div className="event-detail-shell">
        <SiteHeader />

        <main className="event-detail-state">
          <div className="event-detail-state__box">
            <h1>
              Evento não encontrado
            </h1>

            <p>
              {error ||
                "Este evento não está disponível."}
            </p>

            <Link
              to="/events"
              className="event-back-link"
            >
              Voltar aos eventos
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const imageUrl =
    getHighQualityImage(
      event.posterUrl,
    )

  const heroStyle =
    imageUrl
      ? ({
          "--event-background":
            `url("${imageUrl}")`,
        } as CSSProperties)
      : undefined

  return (
    <div className="event-detail-shell">
      <SiteHeader />

      <main className="event-detail-page">
        <section
          className="event-detail-hero"
          style={
            heroStyle
          }
        >
          <div className="event-detail-hero__background" />

          <div className="event-detail-hero__shade" />

          <div className="event-detail-hero__inner">
            <div className="event-detail-hero__information">
              <span className="event-detail-category">
                EVENTO
              </span>

              <h1>
                {event.title}
              </h1>

              <div className="event-detail-meta">
                <div className="event-detail-meta__row">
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

                    <path d="M16 3v4M8 3v4M3 10h18" />
                  </svg>

                  <div>
                    <strong>
                      {formatFullDate(
                        event.eventDate,
                      )}
                    </strong>

                    <span>
                      às{" "}
                      {formatTime(
                        event.eventDate,
                      )}
                    </span>
                  </div>
                </div>

                <div className="event-detail-meta__row">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"
                    />

                    <circle
                      cx="12"
                      cy="10"
                      r="2.5"
                    />
                  </svg>

                  <div>
                    <strong>
                      {
                        event.venue
                      }
                    </strong>

                    <span>
                      {
                        event.city
                      }
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="event-share-button"
                onClick={() =>
                  void handleShare()
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="5"
                    r="3"
                  />

                  <circle
                    cx="6"
                    cy="12"
                    r="3"
                  />

                  <circle
                    cx="18"
                    cy="19"
                    r="3"
                  />

                  <path d="m8.6 10.6 6.8-4.1M8.6 13.4l6.8 4.1" />
                </svg>

                {copied
                  ? "Link copiado"
                  : "Compartilhar"}
              </button>
            </div>

            <div className="event-detail-hero__media">
              {imageUrl ? (
                <img
                  src={
                    imageUrl
                  }
                  alt={
                    event.title
                  }
                />
              ) : (
                <div className="event-detail-hero__placeholder">
                  Elite Eventos
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="event-detail-content">
          <div className="event-detail-description">
            <h2>
              Descrição do evento
            </h2>

            {event.description ? (
              <p>
                {
                  event.description
                }
              </p>
            ) : (
              <p className="event-description-empty">
                O organizador ainda
                não adicionou uma
                descrição para este
                evento.
              </p>
            )}
          </div>

          <aside className="event-ticket-box">
            <span className="event-ticket-box__title">
              Ingressos
            </span>

            <div className="event-ticket-price">
              <small>
                A partir de
              </small>

              <strong>
                {formatPrice(
                  event.price,
                )}
              </strong>
            </div>

            <div className="event-ticket-stock">
              <strong>
                {
                  event
                    .availableCapacity
                }{" "}
                disponíveis
              </strong>

              <span>
                Capacidade total:{" "}
                {
                  event.capacity
                }
              </span>
            </div>

            {!isOrganizer &&
              event.availableCapacity >
                0 && (
                <Link
                  to={`/checkout/${event.id}`}
                  className="event-buy-button"
                >
                  Comprar ingressos
                </Link>
              )}

            {!isOrganizer &&
              event.availableCapacity ===
                0 && (
                <div className="event-sold-out">
                  Evento esgotado
                </div>
              )}

            {isOrganizer && (
              <>
                <p className="event-organizer-message">
                  Visualização pública
                  do seu evento.
                </p>

                <Link
                  to="/organizer"
                  className="event-organizer-return"
                >
                  Voltar ao painel
                </Link>
              </>
            )}
          </aside>
        </section>

        <section className="event-date-section">
          <div className="event-date-section__inner">
            <h2>
              Selecione uma data
            </h2>

            <p>
              Horários referentes ao
              local do evento.
            </p>

            <div className="event-date-selector">
              <div className="event-date-option event-date-option--selected">
                <span>
                  {formatShortWeekday(
                    event.eventDate,
                  )}
                </span>

                <strong>
                  {formatDayMonth(
                    event.eventDate,
                  )}
                </strong>

                <b>
                  {formatTime(
                    event.eventDate,
                  )}
                </b>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}