import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import axios from "axios"

import {
  OrganizerShell,
} from "../../components/organizer/OrganizerShell"

import {
  getOrganizerEvents,
  publishOrganizerEvent,
} from "../../services/organizer.service"

import {
  cancelOrganizerEvent,
  deleteOrganizerDraft,
} from "../../services/organizer-management.service"

import type {
  OrganizerEvent,
} from "../../services/organizer.service"

import {
  getStoredUser,
} from "../../services/auth.service"

import "./Organizer.css"

function formatDate(value: string) {
  const date = new Date(value)

  return {
    date: date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }
}

function formatPrice(value: number | string) {
  return Number(value).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    },
  )
}

function getStatusLabel(status: string) {
  if (status === "PUBLISHED") {
    return "Publicado"
  }

  if (status === "DRAFT") {
    return "Rascunho"
  }

  if (status === "CANCELLED") {
    return "Cancelado"
  }

  if (status === "FINISHED") {
    return "Finalizado"
  }

  return status
}

export function OrganizerDashboard() {
  const navigate = useNavigate()

  const user = useMemo(
    () => getStoredUser(),
    [],
  )

  const [events, setEvents] =
    useState<OrganizerEvent[]>([])

  const [loading, setLoading] =
    useState(true)

  const [publishingId, setPublishingId] =
    useState<string | null>(null)

  const [managingId, setManagingId] =
    useState<string | null>(null)

  const [error, setError] =
    useState("")

  const [openedAt] = useState(() => Date.now())

  useEffect(() => {
    if (
      !user ||
      user.role !== "ORGANIZER"
    ) {
      navigate("/login")
      return
    }

    async function loadEvents() {
      try {
        const result =
          await getOrganizerEvents()

        setEvents(result)
      } catch {
        setError(
          "Não foi possível carregar seus eventos.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadEvents()
  }, [navigate, user])

  async function handlePublish(
    eventId: string,
  ) {
    setPublishingId(eventId)
    setError("")

    try {
      const result =
        await publishOrganizerEvent(
          eventId,
        )

      setEvents((current) =>
        current.map((event) =>
          event.id === eventId
            ? result.event
            : event,
        ),
      )
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível publicar o evento.",
        )
      } else {
        setError(
          "Não foi possível publicar o evento.",
        )
      }
    } finally {
      setPublishingId(null)
    }
  }

  async function handleCancel(
    event: OrganizerEvent,
  ) {
    const confirmed = window.confirm(
      `Cancelar "${event.title}"? O evento deixará de aparecer para novas compras e ingressos ainda válidos serão cancelados.`,
    )

    if (!confirmed) {
      return
    }

    setManagingId(event.id)
    setError("")

    try {
      const result =
        await cancelOrganizerEvent(
          event.id,
        )

      setEvents((current) =>
        current.map((item) =>
          item.id === event.id
            ? result.event
            : item,
        ),
      )
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível cancelar o evento.",
        )
      } else {
        setError(
          "Não foi possível cancelar o evento.",
        )
      }
    } finally {
      setManagingId(null)
    }
  }

  async function handleDeleteDraft(
    event: OrganizerEvent,
  ) {
    const confirmed = window.confirm(
      `Excluir definitivamente o rascunho "${event.title}"? Esta ação não pode ser desfeita.`,
    )

    if (!confirmed) {
      return
    }

    setManagingId(event.id)
    setError("")

    try {
      await deleteOrganizerDraft(
        event.id,
      )

      setEvents((current) =>
        current.filter(
          (item) =>
            item.id !== event.id,
        ),
      )
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível excluir o rascunho.",
        )
      } else {
        setError(
          "Não foi possível excluir o rascunho.",
        )
      }
    } finally {
      setManagingId(null)
    }
  }

  if (
    !user ||
    user.role !== "ORGANIZER"
  ) {
    return null
  }

  const nextEvents = [...events]
    .filter(
      (event) =>
        event.status === "PUBLISHED" &&
        new Date(event.eventDate).getTime() >=
          openedAt,
    )
    .sort(
      (first, second) =>
        new Date(first.eventDate).getTime() -
        new Date(second.eventDate).getTime(),
    )
    .slice(0, 3)

  return (
    <OrganizerShell active="home">
      <section className="organizer-page-heading">
        <div>
          <h1>
            Olá, {user.name}!
          </h1>

          <p>
            Gerencie seus eventos e acompanhe
            o que está publicado.
          </p>
        </div>

        <div className="organizer-page-heading__actions">
          <Link
            to="/events"
            className="organizer-secondary-button"
          >
            Página pública
          </Link>

          <Link
            to="/organizer/events/new"
            className="organizer-primary-button"
          >
            Criar evento
          </Link>
        </div>
      </section>

      {error && (
        <div
          className="organizer-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="organizer-dashboard-grid">
        <section
          id="events"
          className="organizer-panel organizer-events-panel"
        >
          <div className="organizer-panel__header">
            <div>
              <h2>Seus eventos</h2>
              <p>
                Revise, publique e acompanhe os
                eventos da sua organização.
              </p>
            </div>

            <Link to="/organizer/events/new">
              Novo evento
            </Link>
          </div>

          {loading && (
            <div className="organizer-empty-state">
              Carregando eventos...
            </div>
          )}

          {!loading &&
            events.length === 0 && (
            <div className="organizer-empty-state">
              <h3>
                Você ainda não criou nenhum evento.
              </h3>
              <p>
                Comece escolhendo um filme no catálogo.
              </p>
              <Link
                to="/organizer/events/new"
                className="organizer-primary-button"
              >
                Criar primeiro evento
              </Link>
            </div>
          )}

          <div className="organizer-event-list">
            {events.map((event) => {
              const formatted =
                formatDate(event.eventDate)

              return (
                <article
                  key={event.id}
                  className="organizer-event-row"
                >
                  <div className="organizer-event-row__poster">
                    {event.posterUrl ? (
                      <img
                        src={event.posterUrl}
                        alt={event.title}
                      />
                    ) : (
                      <span>E</span>
                    )}
                  </div>

                  <div className="organizer-event-row__main">
                    <div className="organizer-event-row__topline">
                      <span
                        className={`organizer-status organizer-status--${event.status.toLowerCase()}`}
                      >
                        {getStatusLabel(event.status)}
                      </span>
                    </div>

                    <h3>{event.title}</h3>

                    <div className="organizer-event-row__meta">
                      <span>
                        {formatted.date} às {formatted.time}
                      </span>
                      <span>
                        {event.venue} · {event.city}
                      </span>
                    </div>

                    <div className="organizer-event-row__numbers">
                      <span>
                        <strong>{formatPrice(event.price)}</strong>
                        Preço
                      </span>
                      <span>
                        <strong>{event.capacity}</strong>
                        Capacidade
                      </span>
                      <span>
                        <strong>
                          {event.availableCapacity}
                        </strong>
                        Disponíveis
                      </span>
                    </div>
                  </div>

                  <div className="organizer-event-row__actions">
                    {event.status === "DRAFT" && (
                      <>
                        <Link
                          to={`/organizer/events/${event.id}/edit`}
                          className="organizer-row-button organizer-row-button--secondary"
                        >
                          Editar
                        </Link>

                        <button
                          type="button"
                          className="organizer-row-button organizer-row-button--primary"
                          disabled={
                            publishingId === event.id ||
                            managingId === event.id
                          }
                          onClick={() =>
                            void handlePublish(event.id)
                          }
                        >
                          {publishingId === event.id
                            ? "Publicando..."
                            : "Publicar"}
                        </button>

                        <button
                          type="button"
                          className="organizer-row-button organizer-row-button--danger"
                          disabled={
                            managingId === event.id ||
                            publishingId === event.id
                          }
                          onClick={() =>
                            void handleDeleteDraft(event)
                          }
                        >
                          {managingId === event.id
                            ? "Excluindo..."
                            : "Excluir"}
                        </button>
                      </>
                    )}

                    {event.status === "PUBLISHED" && (
                      <>
                        <Link
                          to={`/organizer/events/${event.id}/edit`}
                          className="organizer-row-button organizer-row-button--secondary"
                        >
                          Editar
                        </Link>

                        <Link
                          to={`/events/${event.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="organizer-row-button organizer-row-button--secondary"
                        >
                          Ver página pública
                        </Link>

                        <button
                          type="button"
                          className="organizer-row-button organizer-row-button--danger"
                          disabled={
                            managingId === event.id
                          }
                          onClick={() =>
                            void handleCancel(event)
                          }
                        >
                          {managingId === event.id
                            ? "Cancelando..."
                            : "Cancelar evento"}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <aside className="organizer-dashboard-side">
          <section className="organizer-panel">
            <div className="organizer-panel__header organizer-panel__header--compact">
              <div>
                <h2>Próximos eventos</h2>
              </div>
            </div>

            <div className="organizer-upcoming-list">
              {nextEvents.length === 0 && (
                <p className="organizer-muted-copy">
                  Nenhum evento publicado com data futura.
                </p>
              )}

              {nextEvents.map((event) => {
                const formatted =
                  formatDate(event.eventDate)

                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className="organizer-upcoming-item"
                  >
                    <div className="organizer-upcoming-item__poster">
                      {event.posterUrl ? (
                        <img
                          src={event.posterUrl}
                          alt=""
                        />
                      ) : (
                        <span>E</span>
                      )}
                    </div>

                    <div>
                      <strong>{event.title}</strong>
                      <span>
                        {formatted.date}
                      </span>
                      <small>
                        {formatted.time}
                      </small>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="organizer-panel">
            <div className="organizer-panel__header organizer-panel__header--compact">
              <div>
                <h2>Acesso rápido</h2>
              </div>
            </div>

            <div className="organizer-simple-links">
              <Link to="/organizer/events/new">
                <span>Criar evento</span>
                <b>→</b>
              </Link>

              <Link to="/events">
                <span>Página pública</span>
                <b>→</b>
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </OrganizerShell>
  )
}
