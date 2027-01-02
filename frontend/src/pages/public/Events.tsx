import { useEffect, useMemo, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"

import { FeaturedCarousel } from "../../components/events/FeaturedCarousel"
import { CinemaNews } from "../../components/events/CinemaNews"
import { PopularEvents } from "../../components/events/PopularEvents"
import { LocationPicker, parseEventLocation } from "../../components/events/LocationPicker"
import { SiteHeader } from "../../components/layout/SiteHeader"
import initialEvents from "../../data/initial-events.json"
import { getEvents } from "../../services/events.service"
import type { EventSummary } from "../../services/events.service"
import { formatPrice, formatTime, getHighQualityImage, posterSources } from "../../utils/formatters"
import "./Events.css"
import "./PersiHome.css"

const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "short" })
const weekdayFormatter = new Intl.DateTimeFormat("pt-BR", { weekday: "short" })

function getDateParts(value: string) {
  const date = new Date(value)
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: monthFormatter.format(date).replace(".", "").toUpperCase(),
    weekday: weekdayFormatter.format(date).replace(".", "").toUpperCase(),
  }
}

function CenteredMovieImage({ src, title }: { src: string; title: string }) {
  return (
    <div className="listing__image-frame">
      <img
        className="listing__image-main"
        src={src}
        srcSet={posterSources(src)}
        sizes="260px"
        alt={title}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

export function Events() {
  const [params] = useSearchParams()
  return <EventResults key={params.get("q") ?? ""} />
}
function EventResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryFromUrl = searchParams.get("q") ?? ""
  const selectedState = searchParams.get("uf") ?? ""
  const selectedCity = searchParams.get("cidade") ?? ""
  const [events, setEvents] = useState<EventSummary[]>(() =>
    queryFromUrl ? [] : initialEvents.filter((event) => new Date(event.eventDate).getTime() >= Date.now()),
  )
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState(queryFromUrl)
  const [loading, setLoading] = useState(() => events.length === 0)
  const [error, setError] = useState("")
  const [showAllEvents, setShowAllEvents] = useState(false)

  useEffect(() => {
    let active = true
    getEvents(queryFromUrl || undefined)
      .then((result) => active && setEvents(result))
      .catch(() => {
        if (active) {
          if (queryFromUrl) setEvents([])
          setError("Não foi possível atualizar os eventos.")
        }
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [queryFromUrl])

  const visibleEvents = useMemo(
    () =>
      events.filter((event) => {
        const location = parseEventLocation(event.city)
        if (selectedState && location.state !== selectedState) return false
        if (selectedCity && location.city !== selectedCity) return false
        return true
      }),
    [events, selectedCity, selectedState],
  )

  const featuredEvents = useMemo(() => visibleEvents.filter((event) => Boolean(event.posterUrl)), [visibleEvents])
  const catalogEvents = showAllEvents ? visibleEvents : visibleEvents.slice(0, 6)

  function handleSearch(formEvent: FormEvent) {
    formEvent.preventDefault()
    setSearchOpen(false)
    const next = new URLSearchParams(searchParams)
    const value = search.trim()
    if (value === queryFromUrl.trim()) {
      document.getElementById("event-catalog")?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    if (value) next.set("q", value)
    else next.delete("q")
    setSearchParams(next)
  }

  function handleLocationChange(state: string, city: string) {
    const next = new URLSearchParams(searchParams)
    if (state) next.set("uf", state)
    else next.delete("uf")
    if (city) next.set("cidade", city)
    else next.delete("cidade")
    setSearchParams(next)
  }

  const discovery = (
    <>
      <div
        className="nav-search"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setSearchOpen(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setSearchOpen(false)
            e.currentTarget.querySelector("button")?.focus()
          }
        }}
      >
        <button
          type="button"
          className="search-toggle"
          aria-label="Abrir busca"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((v) => !v)}
        >
          <svg
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="7.5" />
            <path d="m16 16 5 5" />
          </svg>
        </button>
        {searchOpen && (
          <form role="search" className="nav-search-panel" onSubmit={handleSearch}>
            <input
              ref={(input) => {
                if (input && document.activeElement !== input) input.focus()
              }}
              type="search"
              placeholder="Buscar evento ou cidade"
              aria-label="Buscar eventos"
              value={search}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)}
            />
            <button type="submit">Buscar</button>
          </form>
        )}
      </div>
      <div className="hero-locations" id="location-filter">
        <LocationPicker
          events={events}
          value={{ state: selectedState, city: selectedCity }}
          onChange={(value) => handleLocationChange(value.state, value.city)}
        />
      </div>
    </>
  )

  return (
    <div className="home-shell" id="inicio">
      <SiteHeader>{discovery}</SiteHeader>
      <main className="home-main">
        {!loading && featuredEvents.length > 0 && <FeaturedCarousel events={featuredEvents.slice(0, 5)} />}

        <section id="event-catalog" className="lineup">
          <header className="lineup-heading">
            <h2>Em Alta</h2>
            {visibleEvents.length > 6 && (
              <button type="button" onClick={() => setShowAllEvents((value) => !value)} aria-expanded={showAllEvents}>
                <span>{showAllEvents ? "Mostrar menos" : "Ver todos"}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={showAllEvents ? "m6 15 6-6 6 6" : "m9 6 6 6-6 6"} />
                </svg>
              </button>
            )}
          </header>
          {loading && <div className="catalog-state">Carregando a programação…</div>}
          {error && (
            <div className="catalog-state catalog-state--error" role="alert">
              {error}
            </div>
          )}
          {!loading && !error && catalogEvents.length === 0 && (
            <div className="catalog-state">
              <strong>Nenhum evento encontrado.</strong>
              <p>Tente outra busca ou localização.</p>
            </div>
          )}

          {!loading && catalogEvents.length > 0 && (
            <div className={showAllEvents ? "lineup-grid expanded" : "lineup-grid"}>
              {catalogEvents.map((event) => {
                const image = getHighQualityImage(event.posterUrl)
                const date = getDateParts(event.eventDate)
                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className="listing"
                    title={event.title + " · " + event.venue}
                  >
                    {image ? (
                      <CenteredMovieImage src={image} title={event.title} />
                    ) : (
                      <div className="listing__placeholder">Persi Eventos</div>
                    )}

                    {event.availableCapacity === 0 && <span className="listing__sold">Esgotado</span>}
                    <div className="listing__copy">
                      <span className="listing__category">
                        {image?.startsWith("https://image.tmdb.org/") ? "Cinema" : "Evento"}
                      </span>
                      <h3>{event.title}</h3>
                      <div className="listing__meta">
                        <time dateTime={event.eventDate}>
                          <b>
                            {date.day} {date.month}
                          </b>{" "}
                          {formatTime(event.eventDate)}
                        </time>
                        <span aria-label={"A partir de " + formatPrice(event.price)}>{formatPrice(event.price)}</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          <section id="proximos" className="upcoming">
            {visibleEvents.length > 0 && (
              <>
                <h2>Próximos eventos</h2>
                <div className="poster-row">
                  {visibleEvents.map((event) => (
                    <Link key={event.id} to={"/events/" + event.id} aria-label={event.title}>
                      {event.posterUrl ? (
                        <CenteredMovieImage
                          src={getHighQualityImage(event.posterUrl) ?? event.posterUrl}
                          title={event.title}
                        />
                      ) : (
                        <span>{event.title}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
          {visibleEvents.length > 0 && (
            <section className="weekly-agenda">
              <header>
                <h2>Agenda de eventos</h2>
              </header>
              <div>
                {visibleEvents.slice(0, 8).map((event, index) => {
                  const date = getDateParts(event.eventDate)
                  return (
                    <Link className={index === 0 ? "is-current" : ""} key={event.id} to={`/events/${event.id}`}>
                      <span>{date.weekday}</span>
                      <strong>
                        {date.day} {date.month}
                      </strong>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </section>

        {!loading && featuredEvents.length > 1 && <PopularEvents events={featuredEvents} />}

        <div className="lineup">
          <CinemaNews />
        </div>

        <section className="service-promises" aria-label="Benefícios Persi Eventos">
          <article>
            <span>✓</span>
            <div>
              <strong>Compra segura</strong>
              <p>Ambiente protegido e parceiros oficiais.</p>
            </div>
          </article>
          <article>
            <span>◇</span>
            <div>
              <strong>Ingressos 100% oficiais</strong>
              <p>Procedência e validação garantidas.</p>
            </div>
          </article>
          <article>
            <span>↻</span>
            <div>
              <strong>Acesso facilitado</strong>
              <p>Uma experiência simples do início ao fim.</p>
            </div>
          </article>
          <article>
            <span>◎</span>
            <div>
              <strong>Atendimento humano</strong>
              <p>Suporte antes, durante e depois.</p>
            </div>
          </article>
        </section>
      </main>
      <footer className="persi-footer">
        <div className="persi-footer__inner">
          <strong>
            <img src="/ticket-p.svg" alt="" width="32" height="36" />
            Persi Eventos
          </strong>
          <small>© {new Date().getFullYear()} Persi Eventos. Todos os direitos reservados.</small>
        </div>
      </footer>
    </div>
  )
}
