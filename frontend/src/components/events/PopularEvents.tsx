import { useEffect, useState } from "react"
import type { CSSProperties } from "react"
import { Link, useNavigate } from "react-router-dom"
import type { FeaturedEvent } from "./FeaturedCarousel"
import { getHighQualityImage, posterSources } from "../../utils/formatters"

export function PopularEvents({ events }: { events: FeaturedEvent[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const navigate = useNavigate()
  const items = events.slice(0, 8)
  const current = items.length ? ((index % items.length) + items.length) % items.length : 0
  const active = items[current]
  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setIndex((i) => i + 1), 2000)
    return () => window.clearInterval(timer)
  }, [paused, items.length])
  if (!active) return null
  const slots =
    items.length >= 5 ? [-3, -2, -1, 0, 1, 2, 3] : items.map((_, i) => i - Math.floor((items.length - 1) / 2))
  return (
    <section
      className="popular-events"
      aria-label="Eventos em destaque"
      aria-roledescription="carrossel"
      onFocusCapture={(e) => setPaused(e.target.matches(":focus-visible"))}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false)
      }}
    >
      <div className="popular-events__heading">
        <p className="persi-eyebrow">Curadoria</p>
        <h2>Eventos em destaque</h2>
      </div>
      <div className="popular-events__stage">
        {slots.map((offset) => {
          const position = index + offset
          const event = items[((position % items.length) + items.length) % items.length]
          const distance = Math.abs(offset)
          const style = {
            "--offset": offset,
            "--angle": `${offset < 0 ? 20 : offset > 0 ? -20 : 0}deg`,
            "--scale": distance === 0 ? 1 : distance === 1 ? 0.84 : 0.69,
            "--layer": 3 - distance,
            "--visible": distance <= 2 ? 1 : 0,
          } as CSSProperties
          return (
            <button
              type="button"
              key={position}
              className={distance === 0 ? "popular-poster is-active" : "popular-poster"}
              style={style}
              tabIndex={distance > 2 ? -1 : 0}
              aria-hidden={distance > 2}
              aria-label={distance === 0 ? "Ver ingressos de " + event.title : `Selecionar ${event.title}`}
              aria-pressed={distance === 0}
              onClick={() => (distance === 0 ? navigate("/events/" + event.id) : setIndex(position))}
            >
              <img
                src={getHighQualityImage(event.posterUrl) ?? undefined}
                srcSet={posterSources(event.posterUrl)}
                sizes="(max-width: 680px) 35vw, 330px"
                alt=""
                loading={distance === 0 ? "eager" : "lazy"}
              />
            </button>
          )
        })}
      </div>
      <div className="popular-events__details">
        <h3 key={active.id}>{active.title}</h3>
        <p>
          {active.venue} · {active.city}
        </p>
        <Link to={`/events/${active.id}`}>Ver evento →</Link>
      </div>
    </section>
  )
}
