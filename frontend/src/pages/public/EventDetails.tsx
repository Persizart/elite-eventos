import { Link, useParams } from "react-router-dom"

import { SiteHeader } from "../../components/layout/SiteHeader"
import { getStoredUser } from "../../services/auth.service"
import { EventHero, EventSchedule, PurchaseCard } from "./event-details/EventDetailsSections"
import { useEventDetails } from "./event-details/useEventDetails"

import "./EventDetails.css"

function EventState({ title, message }: { title: string; message?: string }) {
  return (
    <div className="event-detail-shell">
      <SiteHeader />
      <main className="event-detail-state">
        <div className="event-detail-state__box">
          <h1>{title}</h1>
          {message && <p>{message}</p>}
          {message && (
            <Link to="/events" className="event-back-link">
              Voltar aos eventos
            </Link>
          )}
        </div>
      </main>
    </div>
  )
}

export function EventDetails() {
  const { id } = useParams()
  const { event, loading, error } = useEventDetails(id)

  if (loading) return <EventState title="Carregando evento…" />
  if (error || !event)
    return <EventState title="Evento não encontrado" message={error || "Este evento não está disponível."} />

  return (
    <div className="event-detail-shell">
      <SiteHeader />
      <main className="event-detail-page">
        <EventHero event={event} />
        <section className="event-detail-content">
          <div className="event-detail-description">
            <h2>Descrição do evento</h2>
            <p className={!event.description ? "event-description-empty" : undefined}>
              {event.description || "O organizador ainda não adicionou uma descrição para este evento."}
            </p>
          </div>
          <PurchaseCard event={event} isOrganizer={getStoredUser()?.role === "ORGANIZER"} />
        </section>
        <EventSchedule eventDate={event.eventDate} />
      </main>
    </div>
  )
}
