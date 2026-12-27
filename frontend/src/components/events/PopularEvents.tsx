import { useEffect, useState } from "react"
import type { CSSProperties } from "react"
import { Link, useNavigate } from "react-router-dom"
import type { FeaturedEvent } from "./FeaturedCarousel"
import { getHighQualityImage } from "../../utils/formatters"

export function PopularEvents({ events }: { events: FeaturedEvent[] }) {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused
  const navigate = useNavigate()
  const items = events.slice(0, 8)
  const current = items.length ? index % items.length : 0
  const active = items[current]
  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 7500)
    return () => window.clearInterval(timer)
  }, [paused, items.length])
  if (!active) return null
  function move(direction: number) {
    setIndex((i) => (i + direction + items.length) % items.length)
  }
  return (
    <section
      className="popular-events"
      aria-label="Eventos em destaque"
      aria-roledescription="carrossel"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      <div className="popular-events__heading">
        <p className="persi-eyebrow">Curadoria</p>
        <h2>Eventos em destaque</h2>
      </div>
      <div
        className="popular-events__stage"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {items.map((event, i) => {
          let offset = (i - current + items.length) % items.length
          if (offset > items.length / 2) offset -= items.length
          const distance = Math.abs(offset)
          const style = {
            "--offset": offset,
            "--angle": `${offset < 0 ? 20 : offset > 0 ? -20 : 0}deg`,
            "--scale": distance === 0 ? 1 : 0.82,
            "--layer": distance === 0 ? 3 : 2,
            "--visible": distance <= 1 ? 1 : 0,
          } as CSSProperties
          return (
            <button
              type="button"
              key={event.id}
              className={distance === 0 ? "popular-poster is-active" : "popular-poster"}
              style={style}
              tabIndex={distance > 1 ? -1 : 0}
              aria-hidden={distance > 1}
              aria-label={distance === 0 ? "Ver ingressos de " + event.title : `Selecionar ${event.title}`}
              aria-pressed={distance === 0}
              onClick={() => (distance === 0 ? navigate("/events/" + event.id) : setIndex(i))}
            >
              <img
                src={getHighQualityImage(event.posterUrl) ?? undefined}
                alt=""
                loading={distance === 0 ? "eager" : "lazy"}
              />
            </button>
          )
        })}
        {items.length > 1 && (
          <div className="popular-controls">
            <button type="button" onClick={() => move(-1)} aria-label="Evento anterior">
              ←
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Próximo evento">
              →
            </button>
          </div>
        )}
      </div>
      <div className="popular-events__details" key={active.id}>
        <h3>{active.title}</h3>
        <p>
          {active.venue} · {active.city}
        </p>
        <Link to={`/events/${active.id}`}>Ver evento →</Link>
      </div>
    </section>
  )
}
