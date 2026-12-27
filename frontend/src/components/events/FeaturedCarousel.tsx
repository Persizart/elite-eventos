import { useEffect, useState } from "react"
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

export function FeaturedCarousel({ events, compact = false }: { events: FeaturedEvent[]; compact?: boolean }) {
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

  if (!compact)
    return (
      <section
        className="spotlight"
        aria-label="Destaques da programação"
        aria-roledescription="carrossel"
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
        }}
      >
        {events.map((item, i) => (
          <img
            key={item.id}
            className={i === current ? "active" : ""}
            src={getHighQualityImage(item.posterUrl) ?? undefined}
            srcSet={posterSources(item.posterUrl)}
            sizes="(max-width:680px) 510px, 1100px"
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding="async"
          />
        ))}
        <div className="spotlight-info" key={event.id}>
          <strong>EM DESTAQUE</strong>
          <h1>{event.title}</h1>
          <div className="spotlight-meta">
            <span>
              <svg viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M7 3v4m10-4v4M3 10h18" />
              </svg>
              {new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" }).format(new Date(event.eventDate))} ·{" "}
              {formatTime(event.eventDate)}
            </span>
            <span>
              <svg viewBox="0 0 24 24">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {event.venue}
            </span>
          </div>
          <Link to={"/events/" + event.id}>Ver ingressos</Link>
        </div>
        {events.length > 1 && (
          <div className="spotlight-dots">
            {events.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={"Exibir " + item.title}
                aria-current={i === current}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </section>
    )
  return (
    <section
      className="login-slides"
      aria-label="Eventos em destaque"
      aria-roledescription="carrossel"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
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
              sizes="(max-width: 760px) 300px, 465px"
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
