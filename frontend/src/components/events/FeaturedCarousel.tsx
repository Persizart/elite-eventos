import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { formatFullDate, formatPrice, formatTime, getHighQualityImage, posterSources } from "../../utils/formatters"
import "./FeaturedCarousel.css"

export interface FeaturedEvent {
  id: string
  title: string
  posterUrl: string | null
  venue: string
  city: string
  eventDate: string
  price: number | string
}

export function FeaturedCarousel({
  events,
  children,
  compact = false,
}: {
  events: FeaturedEvent[]
  children?: ReactNode
  compact?: boolean
}) {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused
  const current = events.length ? index % events.length : 0
  const event = events[current]

  useEffect(() => {
    if (paused || events.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % events.length), 6500)
    return () => window.clearInterval(timer)
  }, [paused, events.length])

  if (!event) return null
  const move = (direction: number) => setIndex((i) => (i + direction + events.length) % events.length)

  return (
    <section
      className={compact ? "login-slides" : "persi-hero"}
      aria-label="Eventos em destaque"
      aria-roledescription="carrossel"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      {!compact && (
        <div className="persi-hero__intro">
          <p className="persi-eyebrow">
            Agenda cultural <span>/</span> Brasil
          </p>
          <h1>
            O próximo evento
            <br />
            começa aqui.
          </h1>
          <p className="persi-hero__description">Descubra sessões, experiências e eventos perto de você.</p>
          {children}
        </div>
      )}
      <div className="persi-hero__feature" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <Link className="persi-hero__images" aria-label={"Ver ingressos de " + event.title} to={"/events/" + event.id}>
          <span
            aria-hidden="true"
            className="persi-hero__backdrop"
            style={{ backgroundImage: "url(" + JSON.stringify(getHighQualityImage(event.posterUrl)) + ")" }}
          />
          {events.map((item, i) => (
            <img
              key={item.id}
              src={getHighQualityImage(item.posterUrl) ?? undefined}
              srcSet={posterSources(item.posterUrl)}
              sizes={compact ? "(max-width: 760px) 300px, 465px" : "(max-width: 680px) 180px, 300px"}
              alt=""
              className={i === current ? "is-active" : ""}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              decoding="async"
            />
          ))}
        </Link>
        <div className="persi-hero__caption">
          <div key={event.id} className="persi-hero__caption-copy">
            <span className="persi-eyebrow">Em destaque</span>
            <Link to={`/events/${event.id}`}>{event.title}</Link>
            <small>
              {formatFullDate(event.eventDate)} · {formatTime(event.eventDate)} · {event.venue} · {event.city}
            </small>
            <small>
              A partir de {formatPrice(event.price)} · <Link to={"/events/" + event.id}>Ver ingressos →</Link>
            </small>
          </div>
          {events.length > 1 && (
            <div className="persi-hero__controls">
              <button type="button" onClick={() => move(-1)} aria-label="Destaque anterior">
                ←
              </button>
              <span>
                {current + 1} / {events.length}
              </span>
              <button type="button" onClick={() => move(1)} aria-label="Próximo destaque">
                →
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
