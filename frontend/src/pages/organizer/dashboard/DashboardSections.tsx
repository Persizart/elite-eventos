import { Link } from "react-router-dom"

import type { OrganizerEvent } from "../../../services/organizer.service"
import { formatPrice } from "../../../utils/formatters"
import { formatOrganizerEventDate, getOrganizerStatusLabel } from "./eventModel"

interface EventActions {
  publishingId: string | null
  managingId: string | null
  onPublish: (id: string) => void
  onCancel: (event: OrganizerEvent) => void
  onDelete: (event: OrganizerEvent) => void
}

function EventActions({ event, actions }: { event: OrganizerEvent; actions: EventActions }) {
  if (event.status === "DRAFT")
    return (
      <div className="organizer-event-row__actions">
        <Link
          to={`/organizer/events/${event.id}/edit`}
          className="organizer-row-button organizer-row-button--secondary"
        >
          Editar
        </Link>
        <button
          type="button"
          className="organizer-row-button organizer-row-button--primary"
          disabled={actions.publishingId === event.id || actions.managingId === event.id}
          onClick={() => actions.onPublish(event.id)}
        >
          {actions.publishingId === event.id ? "Publicando..." : "Publicar"}
        </button>
        <button
          type="button"
          className="organizer-row-button organizer-row-button--danger"
          disabled={actions.managingId === event.id || actions.publishingId === event.id}
          onClick={() => actions.onDelete(event)}
        >
          {actions.managingId === event.id ? "Excluindo..." : "Excluir"}
        </button>
      </div>
    )
  if (event.status === "PUBLISHED")
    return (
      <div className="organizer-event-row__actions">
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
          disabled={actions.managingId === event.id}
          onClick={() => actions.onCancel(event)}
        >
          {actions.managingId === event.id ? "Cancelando..." : "Cancelar evento"}
        </button>
      </div>
    )
  return (
    <div className="organizer-event-row__actions">
      <Link to={`/events/${event.id}`} className="organizer-row-button organizer-row-button--secondary">
        Ver detalhes
      </Link>
    </div>
  )
}

function OrganizerEventRow({ event, actions }: { event: OrganizerEvent; actions: EventActions }) {
  const formatted = formatOrganizerEventDate(event.eventDate)
  return (
    <article className="organizer-event-row">
      <div className="organizer-event-row__poster">
        {event.posterUrl ? <img src={event.posterUrl} alt={event.title} /> : <span>E</span>}
      </div>
      <div className="organizer-event-row__main">
        <div className="organizer-event-row__topline">
          <span className={`organizer-status organizer-status--${event.status.toLowerCase()}`}>
            {getOrganizerStatusLabel(event.status)}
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
            <strong>{formatPrice(event.price)}</strong>Preço
          </span>
          <span>
            <strong>{event.capacity}</strong>Capacidade
          </span>
          <span>
            <strong>{event.availableCapacity}</strong>Disponíveis
          </span>
        </div>
      </div>
      <EventActions event={event} actions={actions} />
    </article>
  )
}

interface EventsPanelProps extends EventActions {
  events: OrganizerEvent[]
  loading: boolean
}

export function EventsPanel({ events, loading, ...actions }: EventsPanelProps) {
  return (
    <section id="events" className="organizer-panel organizer-events-panel">
      <div className="organizer-panel__header">
        <div>
          <h2>Seus eventos</h2>
          <p>Programação, disponibilidade e ações de gestão.</p>
        </div>
        <Link to="/organizer/events/new" className="organizer-panel__new-event">
          <span>+</span> Novo evento
        </Link>
      </div>
      {loading && <div className="organizer-empty-state">Carregando eventos...</div>}
      {!loading && events.length === 0 && (
        <div className="organizer-empty-state">
          <h3>Você ainda não criou nenhum evento.</h3>
          <p>Comece escolhendo um filme no catálogo.</p>
          <Link to="/organizer/events/new" className="organizer-primary-button">
            Criar primeiro evento
          </Link>
        </div>
      )}
      <div className="organizer-event-list">
        {events.map((event) => (
          <OrganizerEventRow key={event.id} event={event} actions={actions} />
        ))}
      </div>
    </section>
  )
}

export function DashboardSide({ events }: { events: OrganizerEvent[] }) {
  return (
    <aside className="organizer-dashboard-side">
      <section className="organizer-panel">
        <div className="organizer-panel__header organizer-panel__header--compact">
          <div>
            <span className="organizer-panel__kicker">AGENDA</span>
            <h2>Próximos eventos</h2>
          </div>
        </div>
        <div className="organizer-upcoming-list">
          {events.length === 0 && <p className="organizer-muted-copy">Nenhum evento publicado com data futura.</p>}
          {events.map((event) => {
            const formatted = formatOrganizerEventDate(event.eventDate)
            return (
              <Link key={event.id} to={`/events/${event.id}`} className="organizer-upcoming-item">
                <div className="organizer-upcoming-item__poster">
                  {event.posterUrl ? <img src={event.posterUrl} alt="" /> : <span>E</span>}
                </div>
                <div>
                  <strong>{event.title}</strong>
                  <span>{formatted.date}</span>
                  <small>{formatted.time}</small>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
      <section className="organizer-panel">
        <div className="organizer-panel__header organizer-panel__header--compact">
          <div>
            <span className="organizer-panel__kicker">ATALHOS</span>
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
  )
}
