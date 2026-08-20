import {
  useEffect,
  useMemo,
  useState,
} from "react"

import axios from "axios"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import {
  createTicketShareLink,
  getMyTickets,
} from "../../services/tickets.service"

import type {
  CustomerTicket,
} from "../../services/tickets.service"

import {
  getStoredUser,
  logout,
} from "../../services/auth.service"

import "./MyTickets.css"

type TicketTab =
  | "ACTIVE"
  | "HISTORY"
  | "CANCELLED"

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

function formatDate(
  value: string,
) {
  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    },
  ).format(new Date(value))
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
  ).format(new Date(value))
}

function getStatusLabel(
  ticket: CustomerTicket,
) {
  if (
    ticket.status ===
    "CANCELLED"
  ) {
    return "Cancelado"
  }

  if (
    ticket.status === "USED"
  ) {
    return "Usado"
  }

  return "Válido"
}

function getStatusClass(
  ticket: CustomerTicket,
) {
  if (
    ticket.status ===
    "CANCELLED"
  ) {
    return "is-cancelled"
  }

  if (
    ticket.status === "USED"
  ) {
    return "is-used"
  }

  return "is-valid"
}

function getTicketTab(
  ticket: CustomerTicket,
): TicketTab {
  if (
    ticket.status ===
    "CANCELLED"
  ) {
    return "CANCELLED"
  }

  if (
    ticket.status === "USED" ||
    new Date(
      ticket.event.eventDate,
    ).getTime() <
      Date.now()
  ) {
    return "HISTORY"
  }

  return "ACTIVE"
}

export function MyTickets() {
  const navigate =
    useNavigate()

  const user =
    getStoredUser()

  const [
    tickets,
    setTickets,
  ] =
    useState<CustomerTicket[]>([])

  const [
    activeTab,
    setActiveTab,
  ] =
    useState<TicketTab>(
      "ACTIVE",
    )

  const [
    expandedTicketId,
    setExpandedTicketId,
  ] =
    useState<string | null>(
      null,
    )

  const [
    shareLinks,
    setShareLinks,
  ] = useState<
    Record<string, string>
  >({})

  const [
    sharingId,
    setSharingId,
  ] =
    useState<string | null>(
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

  useEffect(() => {
    const storedUser =
      getStoredUser()

    if (
      !storedUser ||
      storedUser.role !==
        "CUSTOMER"
    ) {
      navigate("/login")
      return
    }

    async function loadTickets() {
      try {
        const result =
          await getMyTickets()

        setTickets(result)
      } catch {
        setError(
          "Não foi possível carregar seus ingressos.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadTickets()
  }, [navigate])

  const filteredTickets =
    useMemo(
      () =>
        tickets.filter(
          (ticket) =>
            getTicketTab(
              ticket,
            ) === activeTab,
        ),
      [
        tickets,
        activeTab,
      ],
    )

  function handleLogout() {
    logout()
    navigate("/events")
  }

  function toggleDetails(
    ticketId: string,
  ) {
    setExpandedTicketId(
      (current) =>
        current === ticketId
          ? null
          : ticketId,
    )
  }

  async function handleShare(
    ticketId: string,
  ) {
    setSharingId(ticketId)
    setError("")

    try {
      const result =
        await createTicketShareLink(
          ticketId,
        )

      const url =
        `${window.location.origin}` +
        `/shared-tickets/${result.shareToken}`

      setShareLinks(
        (current) => ({
          ...current,
          [ticketId]: url,
        }),
      )

      try {
        await navigator.clipboard.writeText(
          url,
        )
      } catch {
        return
      }
    } catch (error) {
      if (
        axios.isAxiosError(
          error,
        )
      ) {
        setError(
          error.response?.data
            ?.message ??
            "Não foi possível gerar o link.",
        )
      } else {
        setError(
          "Não foi possível gerar o link.",
        )
      }
    } finally {
      setSharingId(null)
    }
  }

  async function copyLink(
    ticketId: string,
  ) {
    const link =
      shareLinks[ticketId]

    if (!link) {
      return
    }

    try {
      await navigator.clipboard.writeText(
        link,
      )
    } catch {
      setError(
        "Não foi possível copiar o link.",
      )
    }
  }

  return (
    <div className="my-tickets-page">
      <header className="my-tickets-topbar">
        <Link
          to="/events"
          className="my-tickets-brand"
        >
          <span className="my-tickets-brand__mark">
            E
          </span>

          <span>
            Elite Eventos
          </span>
        </Link>

        <div className="my-tickets-topbar__account">
          <div className="my-tickets-avatar">
            {user?.name
              ?.charAt(0)
              .toUpperCase() ??
              "E"}
          </div>

          <span>
            Olá,{" "}
            {user?.name
              ?.split(" ")[0] ??
              "cliente"}
          </span>
        </div>
      </header>

      <div className="my-tickets-layout">
        <aside className="my-tickets-sidebar">
          <Link
            to="/events"
            className="my-tickets-back"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>

            Voltar para a página
            principal
          </Link>

          <div className="my-tickets-user">
            <h2>
              Olá,{" "}
              {user?.name
                ?.split(" ")[0] ??
                "cliente"}
              :)
            </h2>

            <p>
              Essa é a sua conta.
            </p>

            <div className="my-tickets-user__email">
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

                <path d="m4 7 8 6 8-6" />
              </svg>

              <span>
                {user?.email}
              </span>
            </div>
          </div>

          <nav className="my-tickets-menu">
            <Link
              to="/my-tickets"
              className="my-tickets-menu__item is-active"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V9a3 3 0 0 0 0 6v1.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V15a3 3 0 0 0 0-6V7.5Z" />

                <path d="M12 8v8" />
              </svg>

              Meus ingressos
            </Link>

            <Link
              to="/events"
              className="my-tickets-menu__item"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                />

                <path d="m10 9 5 3-5 3V9Z" />
              </svg>

              Eventos
            </Link>
          </nav>

          <button
            type="button"
            className="my-tickets-logout"
            onClick={
              handleLogout
            }
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" />
            </svg>

            Sair
          </button>
        </aside>

        <main className="my-tickets-content">
          <section className="my-tickets-heading">
            <h1>
              Meus ingressos
            </h1>

            <p>
              Aqui ficam seus
              ingressos comprados.
              Navegue pelas abas para
              encontrar seus acessos.
            </p>
          </section>

          <div className="my-tickets-tabs">
            <button
              type="button"
              className={
                activeTab ===
                "ACTIVE"
                  ? "is-active"
                  : ""
              }
              onClick={() =>
                setActiveTab(
                  "ACTIVE",
                )
              }
            >
              Ativos
            </button>

            <button
              type="button"
              className={
                activeTab ===
                "HISTORY"
                  ? "is-active"
                  : ""
              }
              onClick={() =>
                setActiveTab(
                  "HISTORY",
                )
              }
            >
              Histórico
            </button>

            <button
              type="button"
              className={
                activeTab ===
                "CANCELLED"
                  ? "is-active"
                  : ""
              }
              onClick={() =>
                setActiveTab(
                  "CANCELLED",
                )
              }
            >
              Cancelados
            </button>
          </div>

          {loading && (
            <div className="my-tickets-state">
              Carregando ingressos...
            </div>
          )}

          {error && (
            <div className="my-tickets-error">
              {error}
            </div>
          )}

          {!loading &&
            filteredTickets.length ===
              0 && (
              <div className="my-tickets-empty">
                <h2>
                  Nenhum ingresso
                  nesta categoria
                </h2>

                <p>
                  Seus ingressos
                  aparecerão aqui
                  quando estiverem
                  disponíveis.
                </p>

                {activeTab ===
                  "ACTIVE" && (
                  <Link to="/events">
                    Explorar eventos
                  </Link>
                )}
              </div>
            )}

          <section className="my-tickets-orders">
            {filteredTickets.map(
              (ticket) => {
                const image =
                  getHighQualityImage(
                    ticket.event
                      .posterUrl,
                  )

                const expanded =
                  expandedTicketId ===
                  ticket.id

                return (
                  <article
                    key={
                      ticket.id
                    }
                    className={
                      expanded
                        ? "my-ticket-order is-expanded"
                        : "my-ticket-order"
                    }
                  >
                    <div className="my-ticket-order__code">
                      <span>
                        Código do
                        ingresso:
                      </span>

                      <strong>
                        {
                          ticket.ticketNumber
                        }
                      </strong>
                    </div>

                    <div className="my-ticket-order__summary">
                      <div className="my-ticket-order__poster">
                        {image ? (
                          <img
                            src={image}
                            alt={
                              ticket
                                .event
                                .title
                            }
                          />
                        ) : (
                          <div className="my-ticket-order__poster-placeholder">
                            E
                          </div>
                        )}
                      </div>

                      <div className="my-ticket-order__info">
                        <h2>
                          {
                            ticket
                              .event
                              .title
                          }
                        </h2>

                        <div className="my-ticket-order__meta">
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
                                ticket
                                  .event
                                  .eventDate,
                              )}

                              <b />

                              {formatTime(
                                ticket
                                  .event
                                  .eventDate,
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
                              {
                                ticket
                                  .event
                                  .venue
                              }
                            </span>
                          </div>

                          <div>
                            <svg
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path d="M4 7h16v10H4z" />

                              <path d="M8 10h8M8 14h5" />
                            </svg>

                            <span>
                              {
                                ticket
                                  .event
                                  .city
                              }
                            </span>
                          </div>
                        </div>

                        <div className="my-ticket-order__badges">
                          <span
                            className={`my-ticket-status ${getStatusClass(
                              ticket,
                            )}`}
                          >
                            {getStatusLabel(
                              ticket,
                            )}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="my-ticket-details-button"
                        onClick={() =>
                          toggleDetails(
                            ticket.id,
                          )
                        }
                      >
                        <span>
                          {expanded
                            ? "Ocultar detalhes"
                            : "Ver detalhes"}
                        </span>

                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="m9 6 6 6-6 6" />
                        </svg>
                      </button>
                    </div>

                    {expanded && (
                      <div className="my-ticket-order__details">
                        <div className="my-ticket-access">
                          <div>
                            <span>
                              Código
                              manual
                            </span>

                            <strong>
                              {
                                ticket.manualCode
                              }
                            </strong>
                          </div>

                          <div>
                            <span>
                              Ingresso
                            </span>

                            <strong>
                              {
                                ticket.ticketNumber
                              }
                            </strong>
                          </div>
                        </div>

                        <div className="my-ticket-qr">
                          <img
                            src={
                              ticket.qrCodeDataUrl
                            }
                            alt={`QR Code do ingresso ${ticket.ticketNumber}`}
                          />

                          <span>
                            Apresente
                            este código
                            na entrada
                          </span>
                        </div>

                        <div className="my-ticket-share">
                          {!shareLinks[
                            ticket.id
                          ] ? (
                            <button
                              type="button"
                              disabled={
                                sharingId ===
                                ticket.id
                              }
                              onClick={() =>
                                void handleShare(
                                  ticket.id,
                                )
                              }
                            >
                              {sharingId ===
                              ticket.id
                                ? "Gerando..."
                                : "Compartilhar ingresso"}
                            </button>
                          ) : (
                            <>
                              <input
                                readOnly
                                value={
                                  shareLinks[
                                    ticket
                                      .id
                                  ]
                                }
                              />

                              <button
                                type="button"
                                onClick={() =>
                                  void copyLink(
                                    ticket.id,
                                  )
                                }
                              >
                                Copiar
                              </button>

                              <a
                                href={
                                  shareLinks[
                                    ticket
                                      .id
                                  ]
                                }
                                target="_blank"
                                rel="noreferrer"
                              >
                                Abrir
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                )
              },
            )}
          </section>
        </main>
      </div>
    </div>
  )
}