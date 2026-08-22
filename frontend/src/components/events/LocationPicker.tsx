import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import type {
  ChangeEvent,
} from "react"

import "./LocationPicker.css"

const BRAZIL_STATES = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
]

const STATE_PATTERN =
  BRAZIL_STATES.join("|")

export interface LocationSourceEvent {
  city: string
}

export interface SelectedLocation {
  state: string
  city: string
}

interface ParsedLocation {
  state: string
  city: string
}

interface LocationPickerProps {
  events: LocationSourceEvent[]
  value: SelectedLocation
  onChange: (
    value: SelectedLocation,
  ) => void
}

// oxlint-disable-next-line react/only-export-components -- utilitário público mantido junto ao contrato de localização
export function parseEventLocation(
  value: string,
): ParsedLocation {
  const normalized =
    value.trim()

  if (!normalized) {
    return {
      state: "",
      city: "",
    }
  }

  const matcher =
    new RegExp(
      `^(.*?)(?:\\s*[-–—/,]\\s*|\\s+)(${STATE_PATTERN})$`,
      "i",
    )

  const match =
    normalized.match(matcher)

  if (!match) {
    return {
      state: "",
      city: normalized,
    }
  }

  return {
    city:
      match[1]?.trim() ??
      normalized,
    state:
      match[2]?.toUpperCase() ??
      "",
  }
}

export function LocationPicker({
  events,
  value,
  onChange,
}: LocationPickerProps) {
  const rootRef =
    useRef<HTMLDivElement | null>(
      null,
    )

  const [
    open,
    setOpen,
  ] =
    useState(false)

  const [
    draftState,
    setDraftState,
  ] =
    useState(value.state)

  const [
    draftCity,
    setDraftCity,
  ] =
    useState(value.city)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sincroniza o rascunho quando o filtro controlado é limpo
    setDraftState(value.state)
    setDraftCity(value.city)
  }, [
    value.city,
    value.state,
  ])

  useEffect(() => {
    function handlePointerDown(
      event: PointerEvent,
    ) {
      const root =
        rootRef.current

      if (
        root &&
        !root.contains(
          event.target as Node,
        )
      ) {
        setOpen(false)
      }
    }

    document.addEventListener(
      "pointerdown",
      handlePointerDown,
    )

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      )
    }
  }, [])

  const locations =
    useMemo(
      () =>
        events
          .map((event) =>
            parseEventLocation(
              event.city,
            ),
          )
          .filter(
            (location) =>
              Boolean(location.city),
          ),
      [events],
    )

  const states =
    useMemo(
      () =>
        Array.from(
          new Set(
            locations
              .map(
                (location) =>
                  location.state,
              )
              .filter(Boolean),
          ),
        ).sort(
          (first, second) =>
            first.localeCompare(
              second,
              "pt-BR",
            ),
        ),
      [locations],
    )

  const cities =
    useMemo(
      () =>
        Array.from(
          new Set(
            locations
              .filter(
                (location) =>
                  !draftState ||
                  location.state ===
                    draftState,
              )
              .map(
                (location) =>
                  location.city,
              ),
          ),
        ).sort(
          (first, second) =>
            first.localeCompare(
              second,
              "pt-BR",
            ),
        ),
      [
        draftState,
        locations,
      ],
    )

  const label =
    value.city
      ? value.state
        ? `${value.city} - ${value.state}`
        : value.city
      : value.state
        ? value.state
        : "Todos os lugares"

  function handleApply() {
    onChange({
      state: draftState,
      city: draftCity,
    })

    setOpen(false)
  }

  function handleClear() {
    setDraftState("")
    setDraftCity("")

    onChange({
      state: "",
      city: "",
    })

    setOpen(false)
  }

  return (
    <div
      className="elite-location-picker"
      ref={rootRef}
    >
      <button
        type="button"
        className="elite-location-picker__trigger"
        aria-expanded={open}
        onClick={() =>
          setOpen(
            (current) =>
              !current,
          )
        }
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M12 21s6-5.2 6-12a6 6 0 1 0-12 0c0 6.8 6 12 6 12Z"
          />

          <circle
            cx="12"
            cy="9"
            r="2.5"
          />
        </svg>

        <span>
          {label}
        </span>

        <svg
          className="elite-location-picker__chevron"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="m8 10 4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div className="elite-location-picker__panel">
          <div className="elite-location-picker__heading">
            <strong>
              Escolha sua localização
            </strong>

            <button
              type="button"
              aria-label="Fechar"
              onClick={() =>
                setOpen(false)
              }
            >
              ×
            </button>
          </div>

          <label>
            <span>Estado</span>

            <select
              value={draftState}
              onChange={(
                event: ChangeEvent<HTMLSelectElement>,
              ) => {
                setDraftState(
                  event.target.value,
                )

                setDraftCity("")
              }}
            >
              <option value="">
                Todos os estados
              </option>

              {states.map(
                (state) => (
                  <option
                    key={state}
                    value={state}
                  >
                    {state}
                  </option>
                ),
              )}
            </select>
          </label>

          <label>
            <span>Cidade</span>

            <select
              value={draftCity}
              onChange={(
                event: ChangeEvent<HTMLSelectElement>,
              ) =>
                setDraftCity(
                  event.target.value,
                )
              }
            >
              <option value="">
                Todas as cidades
              </option>

              {cities.map(
                (city) => (
                  <option
                    key={city}
                    value={city}
                  >
                    {city}
                  </option>
                ),
              )}
            </select>
          </label>

          <div className="elite-location-picker__actions">
            <button
              type="button"
              className="elite-location-picker__clear"
              onClick={
                handleClear
              }
            >
              Limpar
            </button>

            <button
              type="button"
              className="elite-location-picker__apply"
              onClick={
                handleApply
              }
            >
              Aplicar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
