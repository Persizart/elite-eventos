import { useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { formatFullDate, formatPrice, formatTime, getHighQualityImage } from "../../utils/formatters"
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

interface FeaturedCarouselProps {
  events: FeaturedEvent[]
  children: ReactNode
  autoPlayMs?: number
}

export function FeaturedCarousel({ events, children, autoPlayMs = 6500 }: FeaturedCarouselProps) {
  const safeEvents = useMemo(() => events.filter(Boolean), [events])
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const currentIndex = safeEvents.length ? activeIndex % safeEvents.length : 0
  const event = safeEvents[currentIndex]

  useEffect(() => {
    if (paused || safeEvents.length < 2 || autoPlayMs <= 0) return
    const timer = window.setInterval(() => setActiveIndex((value) => value + 1), autoPlayMs)
    return () => window.clearInterval(timer)
  }, [autoPlayMs, paused, safeEvents.length])

  if (!event) return null
  const image = getHighQualityImage(event.posterUrl)
  const artworkEvents =
    safeEvents.length < 3
      ? safeEvents
      : [-1, 0, 1].map((offset) => safeEvents[(currentIndex + offset + safeEvents.length) % safeEvents.length])
  const artworkImages = artworkEvents
    .map((item) => ({ id: item.id, src: getHighQualityImage(item.posterUrl), active: item.id === event.id }))
    .filter((item): item is { id: string; src: string; active: boolean } => Boolean(item.src))

  function move(direction: -1 | 1) {
    setActiveIndex((value) => (value + direction + safeEvents.length) % safeEvents.length)
  }

  return (
    <section
      className="home-hero"
      aria-roledescription="carrossel"
      aria-label="Eventos em destaque"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {image && (
        <div className="home-hero__artwork" aria-hidden="true">
          <img
            className="home-hero__background home-hero__background--fill"
            src={image}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
          <div className={`home-hero__mosaic home-hero__mosaic--${artworkImages.length}`}>
            {artworkImages.map((item) => (
              <div
                key={item.id}
                className={item.active ? "home-hero__mosaic-panel is-active" : "home-hero__mosaic-panel"}
              >
                <img src={item.src} alt="" loading={item.active ? "eager" : "lazy"} decoding="async" />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="home-hero__overlay" />

      <div className="home-hero__content">
        <div className="home-hero__discovery">
          <h1>
            Viva o que
            <br />
            acontece agora.
          </h1>
          {children}
        </div>

        <div className="home-hero__event">
          <span className="home-hero__eyebrow">Em destaque</span>
          <h2>{event.title}</h2>
          <p className="home-hero__date">
            {formatFullDate(event.eventDate)}, {formatTime(event.eventDate)}
          </p>
          <p className="home-hero__place">
            {event.venue}
            <small>{event.city}</small>
          </p>
          <Link to={`/events/${event.id}`} className="home-hero__cta">
            Ver ingressos
          </Link>
          <p className="home-hero__price">
            A partir de <strong>{formatPrice(event.price)}</strong>
          </p>
        </div>
      </div>

      {safeEvents.length > 1 && (
        <div className="home-hero__navigation">
          <button type="button" onClick={() => move(-1)} aria-label="Evento anterior">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span>
            {String(currentIndex + 1).padStart(2, "0")} / {String(safeEvents.length).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => move(1)} aria-label="Próximo evento">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      )}
    </section>
  )
}
