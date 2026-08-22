import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"

import type {
  MouseEvent,
} from "react"

import {
  Link,
} from "react-router-dom"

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
  autoPlayMs?: number
}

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
    date
      .toLocaleDateString(
        "pt-BR",
        {
          weekday: "short",
        },
      )
      .replace(".", "")

  const day =
    date.toLocaleDateString(
      "pt-BR",
      {
        day: "2-digit",
      },
    )

  const month =
    date
      .toLocaleDateString(
        "pt-BR",
        {
          month: "short",
        },
      )
      .replace(".", "")

  const time =
    date.toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    )

  return `${weekday}, ${day} de ${month} às ${time}`
}

function formatPrice(
  value: number | string,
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

function getRelativePosition(
  index: number,
  activeIndex: number,
  length: number,
) {
  if (length <= 1) {
    return 0
  }

  let difference =
    index - activeIndex

  const half =
    Math.floor(
      length / 2,
    )

  if (
    difference > half
  ) {
    difference -= length
  }

  if (
    difference < -half
  ) {
    difference += length
  }

  return difference
}

function getPositionClass(
  position: number,
) {
  if (position === 0) {
    return "is-active"
  }

  if (position === -1) {
    return "is-prev"
  }

  if (position === 1) {
    return "is-next"
  }

  if (position === -2) {
    return "is-prev-far"
  }

  if (position === 2) {
    return "is-next-far"
  }

  return "is-hidden"
}

export function FeaturedCarousel({
  events,
  autoPlayMs = 5500,
}: FeaturedCarouselProps) {
  const [
    activeIndex,
    setActiveIndex,
  ] =
    useState(0)

  const [
    paused,
    setPaused,
  ] =
    useState(false)

  const safeEvents =
    useMemo(
      () =>
        events.filter(
          Boolean,
        ),
      [events],
    )

  useEffect(() => {
    if (
      activeIndex >=
        safeEvents.length &&
      safeEvents.length > 0
    ) {
      // oxlint-disable-next-line react/set-state-in-effect -- normaliza o índice quando a lista remota diminui
      setActiveIndex(0)
    }
  }, [
    activeIndex,
    safeEvents.length,
  ])

  const goTo =
    useCallback(
      (
        index: number,
      ) => {
        if (
          safeEvents.length ===
          0
        ) {
          return
        }

        const normalized =
          (
            index +
            safeEvents.length
          ) %
          safeEvents.length

        setActiveIndex(
          normalized,
        )
      },
      [
        safeEvents.length,
      ],
    )

  const goPrevious =
    useCallback(
      () => {
        goTo(
          activeIndex - 1,
        )
      },
      [
        activeIndex,
        goTo,
      ],
    )

  const goNext =
    useCallback(
      () => {
        goTo(
          activeIndex + 1,
        )
      },
      [
        activeIndex,
        goTo,
      ],
    )

  useEffect(() => {
    if (
      paused ||
      safeEvents.length <=
        1 ||
      autoPlayMs <= 0
    ) {
      return
    }

    const interval =
      window.setInterval(
        () => {
          setActiveIndex(
            (current) =>
              (
                current +
                1
              ) %
              safeEvents.length,
          )
        },
        autoPlayMs,
      )

    return () => {
      window.clearInterval(
        interval,
      )
    }
  }, [
    autoPlayMs,
    paused,
    safeEvents.length,
  ])

  if (
    safeEvents.length ===
    0
  ) {
    return null
  }

  const activeEvent =
    safeEvents[
      activeIndex
    ]

  return (
    <section
      className="featured-stack"
      aria-label="Eventos em destaque"
      onMouseEnter={() =>
        setPaused(true)
      }
      onMouseLeave={() =>
        setPaused(false)
      }
      onFocusCapture={() =>
        setPaused(true)
      }
      onBlurCapture={() =>
        setPaused(false)
      }
    >
      <div className="featured-stack__stage">
        <div className="featured-stack__cards">
          {safeEvents.map(
            (
              event,
              index,
            ) => {
              const position =
                getRelativePosition(
                  index,
                  activeIndex,
                  safeEvents.length,
                )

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
                  className={`featured-stack__card ${getPositionClass(position)}`}
                  aria-hidden={
                    position !== 0
                  }
                  tabIndex={
                    position === 0
                      ? 0
                      : -1
                  }
                  onClick={(
                    clickEvent:
                      MouseEvent<HTMLAnchorElement>,
                  ) => {
                    if (
                      position !== 0
                    ) {
                      clickEvent.preventDefault()
                      goTo(index)
                    }
                  }}
                >
                  {image ? (
                    <div className="featured-stack__image-frame">
                      <img
                        className="featured-stack__card-image"
                        src={image}
                        alt={
                          event.title
                        }
                      />
                    </div>
                  ) : (
                    <div className="featured-stack__placeholder">
                      Sem imagem
                    </div>
                  )}
                </Link>
              )
            },
          )}
        </div>

        {safeEvents.length >
          1 && (
          <>
            <button
              type="button"
              className="featured-stack__arrow featured-stack__arrow--left"
              aria-label="Evento anterior"
              onClick={
                goPrevious
              }
            >
              ‹
            </button>

            <button
              type="button"
              className="featured-stack__arrow featured-stack__arrow--right"
              aria-label="Próximo evento"
              onClick={
                goNext
              }
            >
              ›
            </button>
          </>
        )}
      </div>

      <div className="featured-stack__details">
        <Link
          to={`/events/${activeEvent.id}`}
          className="featured-stack__title"
        >
          {
            activeEvent.title
          }
        </Link>

        <div className="featured-stack__meta">
          <span>
            {
              activeEvent.venue
            }{" "}
            ·{" "}
            {
              activeEvent.city
            }
          </span>

          <span>
            {formatDate(
              activeEvent.eventDate,
            )}
          </span>
        </div>

        <div className="featured-stack__price">
          <span>
            A partir de
          </span>

          <strong>
            {formatPrice(
              activeEvent.price,
            )}
          </strong>
        </div>
      </div>
    </section>
  )
}
