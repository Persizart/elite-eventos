import { useState } from "react"
import type { CSSProperties } from "react"
import { Link } from "react-router-dom"

import type { EventDetails } from "../../../services/events.service"
import {
  formatDayMonth,
  formatFullDate,
  formatPrice,
  formatShortWeekday,
  formatTime,
  getHighQualityImage,
} from "../../../utils/formatters"

export function EventHero({ event }: { event: EventDetails }) {
  const [copied, setCopied] = useState(false)
  const imageUrl = getHighQualityImage(event.posterUrl)
  const style = imageUrl ? ({ "--event-background": `url("${imageUrl}")` } as CSSProperties) : undefined

  async function share() {
    try {
      if (navigator.share) return await navigator.share({ title: event.title, url: location.href })
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* O usuário pode cancelar o compartilhamento. */
    }
  }

  return (
    <section className="event-detail-hero" style={style}>
      <div className="event-detail-hero__background" />
      <div className="event-detail-hero__shade" />
      <div className="event-detail-hero__inner">
        <div className="event-detail-hero__information">
          <span className="event-detail-category">EVENTO</span>
          <h1>{event.title}</h1>
          <div className="event-detail-meta">
            <div className="event-detail-meta__row">
              <span aria-hidden="true">●</span>
              <div>
                <strong>{formatFullDate(event.eventDate)}</strong>
                <span>às {formatTime(event.eventDate)}</span>
              </div>
            </div>
            <div className="event-detail-meta__row">
              <span aria-hidden="true">●</span>
              <div>
                <strong>{event.venue}</strong>
                <span>{event.city}</span>
              </div>
            </div>
          </div>
          <button type="button" className="event-share-button" onClick={() => void share()}>
            {copied ? "Link copiado" : "Compartilhar evento"}
          </button>
        </div>
        <div className="event-detail-hero__media">
          {imageUrl ? (
            <img src={imageUrl} alt={`Cartaz de ${event.title}`} />
          ) : (
            <div className="event-detail-hero__placeholder">Elite Eventos</div>
          )}
        </div>
      </div>
    </section>
  )
}

export function PurchaseCard({ event, isOrganizer }: { event: EventDetails; isOrganizer: boolean }) {
  return (
    <aside className="event-ticket-box" aria-label="Compra de ingressos">
      <span className="event-ticket-box__title">Ingressos</span>
      <div className="event-ticket-price">
        <small>A partir de</small>
        <strong>{formatPrice(event.price)}</strong>
      </div>
      <div className="event-ticket-stock">
        <strong>{event.availableCapacity} disponíveis</strong>
        <span>Capacidade total: {event.capacity}</span>
      </div>
      {isOrganizer ? (
        <>
          <p className="event-organizer-message">Visualização pública do seu evento.</p>
          <Link to="/organizer" className="event-organizer-return">
            Voltar ao painel
          </Link>
        </>
      ) : event.availableCapacity > 0 ? (
        <Link to={`/checkout/${event.id}`} className="event-buy-button">
          Comprar ingressos
        </Link>
      ) : (
        <div className="event-sold-out">Evento esgotado</div>
      )}
    </aside>
  )
}

export function EventSchedule({ eventDate }: { eventDate: string }) {
  return (
    <section className="event-date-section">
      <div className="event-date-section__inner">
        <h2>Data e horário</h2>
        <p>Horário referente ao local do evento.</p>
        <div className="event-date-selector">
          <div className="event-date-option event-date-option--selected">
            <span>{formatShortWeekday(eventDate)}</span>
            <strong>{formatDayMonth(eventDate)}</strong>
            <b>{formatTime(eventDate)}</b>
          </div>
        </div>
      </div>
    </section>
  )
}
