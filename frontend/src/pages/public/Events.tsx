import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import type {
  ChangeEvent,
  FormEvent,
} from "react"

import {
  Link,
  useSearchParams,
} from "react-router-dom"

import {
  FeaturedCarousel,
} from "../../components/events/FeaturedCarousel"

import {
  LocationPicker,
  parseEventLocation,
} from "../../components/events/LocationPicker"

import {
  SiteHeader,
} from "../../components/layout/SiteHeader"

import {
  getEvents,
} from "../../services/events.service"

import type {
  EventSummary,
} from "../../services/events.service"

import "./Events.css"

function getHighQualityImage(
  url: string | null,
) {
  if (!url) {
    return null
  }

  if (
    url.includes(
      "image.tmdb.org/t/p/",
    )
  ) {
    return url.replace(
      /\/t\/p\/[^/]+\//,
      "/t/p/original/",
    )
  }

  return url
}

function formatDate(
  value: string,
) {
  const date =
    new Date(value)

  const weekday =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        weekday: "short",
      },
    )
      .format(date)
      .replace(".", "")

  const day =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        day: "2-digit",
      },
    ).format(date)

  const month =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        month: "short",
      },
    )
      .format(date)
      .replace(".", "")

  const time =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    ).format(date)

  return `${weekday}, ${day} de ${month} às ${time}`
}

function formatPrice(
  value: string,
) {
  return Number(
    value,
  ).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    },
  )
}

export function Events() {
  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams()

  const queryFromUrl =
    searchParams.get("q") ?? ""

  const selectedState =
    searchParams.get("uf") ?? ""

  const selectedCity =
    searchParams.get("cidade") ?? ""

  const [
    events,
    setEvents,
  ] =
    useState<EventSummary[]>([])

  const [
    search,
    setSearch,
  ] =
    useState(queryFromUrl)

  const [
    loading,
    setLoading,
  ] =
    useState(true)

  const [
    error,
    setError,
  ] =
    useState("")

  const [
    railPaused,
    setRailPaused,
  ] =
    useState(false)

  const railRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  async function loadEvents(
    query?: string,
  ) {
    setLoading(true)
    setError("")

    try {
      const result =
        await getEvents(query)

      setEvents(result)
    } catch {
      setError(
        "Não foi possível carregar os eventos.",
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- a URL é a fonte do filtro e dispara a busca remota
    void loadEvents(
      queryFromUrl ||
        undefined,
    )
  }, [queryFromUrl])

  const visibleEvents =
    useMemo(
      () =>
        events.filter(
          (event) => {
            const location =
              parseEventLocation(
                event.city,
              )

            if (
              selectedState &&
              location.state !==
                selectedState
            ) {
              return false
            }

            if (
              selectedCity &&
              location.city !==
                selectedCity
            ) {
              return false
            }

            return true
          },
        ),
      [
        events,
        selectedCity,
        selectedState,
      ],
    )

  const featuredEvents =
    useMemo(
      () =>
        visibleEvents
          .filter(
            (event) =>
              Boolean(
                event.posterUrl,
              ),
          )
          .slice(0, 6),
      [visibleEvents],
    )

  useEffect(() => {
    railRef.current?.scrollTo({
      left: 0,
    })
  }, [
    selectedCity,
    selectedState,
  ])

  useEffect(() => {
    if (
      railPaused ||
      visibleEvents.length <= 1
    ) {
      return
    }

    const interval =
      window.setInterval(
        () => {
          const rail =
            railRef.current

          if (!rail) {
            return
          }

          const first =
            rail
              .firstElementChild as
              | HTMLElement
              | null

          if (!first) {
            return
          }

          const distance =
            first.offsetWidth + 22

          const maxScroll =
            rail.scrollWidth -
            rail.clientWidth

          if (
            rail.scrollLeft >=
            maxScroll - 10
          ) {
            rail.scrollTo({
              left: 0,
              behavior:
                "smooth",
            })

            return
          }

          rail.scrollBy({
            left: distance,
            behavior: "smooth",
          })
        },
        4200,
      )

    return () => {
      window.clearInterval(
        interval,
      )
    }
  }, [
    railPaused,
    visibleEvents.length,
  ])

  function handleSearch(
    formEvent: FormEvent,
  ) {
    formEvent.preventDefault()

    const value =
      search.trim()

    const next =
      new URLSearchParams(
        searchParams,
      )

    if (value) {
      next.set(
        "q",
        value,
      )
    } else {
      next.delete("q")
    }

    setSearchParams(next)
  }

  function handleLocationChange(
    state: string,
    city: string,
  ) {
    const next =
      new URLSearchParams(
        searchParams,
      )

    if (state) {
      next.set(
        "uf",
        state,
      )
    } else {
      next.delete("uf")
    }

    if (city) {
      next.set(
        "cidade",
        city,
      )
    } else {
      next.delete("cidade")
    }

    setSearchParams(next)
  }

  function moveRail(
    direction: -1 | 1,
  ) {
    const rail =
      railRef.current

    if (!rail) {
      return
    }

    const first =
      rail
        .firstElementChild as
        | HTMLElement
        | null

    if (!first) {
      return
    }

    rail.scrollBy({
      left:
        direction *
        (first.offsetWidth + 22),

      behavior: "smooth",
    })
  }

  return (
    <>
      <SiteHeader />

      <main className="elite-home">
        <section className="elite-home-search">
          <form
            className="elite-search-box"
            onSubmit={handleSearch}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="m21 21-4.4-4.4m2.4-5.6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
              />
            </svg>

            <input
              type="search"
              placeholder="Buscar eventos, filmes ou locais"
              value={search}
              onChange={(
                event: ChangeEvent<HTMLInputElement>,
              ) =>
                setSearch(
                  event.target
                    .value,
                )
              }
            />

            <button
              type="submit"
            >
              Buscar
            </button>
          </form>

          <LocationPicker
            events={events}
            value={{
              state:
                selectedState,
              city:
                selectedCity,
            }}
            onChange={(value) =>
              handleLocationChange(
                value.state,
                value.city,
              )
            }
          />
        </section>

        {!loading &&
          featuredEvents.length >
            0 && (
            <FeaturedCarousel
              events={featuredEvents}
            />
          )}

        <section className="elite-explore">
          <div className="elite-explore__heading">
            <div>
              <h2>
                Explore os eventos
              </h2>

              <p>
                Encontre experiências
                para aproveitar.
              </p>
            </div>

            <div className="elite-rail-controls">
              <button
                type="button"
                onClick={() =>
                  moveRail(-1)
                }
                aria-label="Eventos anteriores"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() =>
                  moveRail(1)
                }
                aria-label="Próximos eventos"
              >
                ›
              </button>
            </div>
          </div>

          {loading && (
            <div className="elite-state">
              Carregando eventos...
            </div>
          )}

          {error && (
            <div
              className="elite-state elite-state--error"
              role="alert"
            >
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            visibleEvents.length ===
              0 && (
              <div className="elite-state">
                <strong>
                  Nenhum evento
                  encontrado
                </strong>

                <p>
                  Tente outra busca ou
                  localização.
                </p>
              </div>
            )}

          {!loading &&
            visibleEvents.length >
              0 && (
              <div
                className="elite-event-rail"
                ref={railRef}
                onMouseEnter={() =>
                  setRailPaused(true)
                }
                onMouseLeave={() =>
                  setRailPaused(
                    false,
                  )
                }
              >
                {visibleEvents.map(
                  (event) => {
                    const image =
                      getHighQualityImage(
                        event.posterUrl,
                      )

                    return (
                      <Link
                        key={
                          event.id
                        }
                        to={`/events/${event.id}`}
                        className="elite-event-card"
                      >
                        <div className="elite-event-card__image">
                          {image ? (
                            <>
                              <img
                                className="elite-event-card__image-bg"
                                src={
                                  image
                                }
                                alt=""
                                aria-hidden="true"
                              />

                              <img
                                className="elite-event-card__image-main"
                                src={
                                  image
                                }
                                alt={
                                  event.title
                                }
                              />
                            </>
                          ) : (
                            <div className="elite-event-card__placeholder">
                              Sem imagem
                            </div>
                          )}

                          {event.availableCapacity ===
                            0 && (
                            <span className="elite-sold-out">
                              Esgotado
                            </span>
                          )}
                        </div>

                        <div className="elite-event-card__body">
                          <h3>
                            {
                              event.title
                            }
                          </h3>

                          <p className="elite-event-card__date">
                            {formatDate(
                              event.eventDate,
                            )}
                          </p>

                          <p className="elite-event-card__venue">
                            {
                              event.venue
                            }
                          </p>

                          <p className="elite-event-card__city">
                            {
                              event.city
                            }
                          </p>

                          <div className="elite-event-card__price">
                            <span>
                              A partir de
                            </span>

                            <strong>
                              {formatPrice(
                                event.price,
                              )}
                            </strong>
                          </div>
                        </div>
                      </Link>
                    )
                  },
                )}
              </div>
            )}
        </section>
      </main>
    </>
  )
}
