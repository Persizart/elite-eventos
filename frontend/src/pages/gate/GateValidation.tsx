import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"

import type { FormEvent } from "react"

import { useNavigate } from "react-router-dom"
import axios from "axios"

import { QRScanner } from "../../components/gate/QRScanner"
import { api } from "../../services/api"

import {
  getStoredUser,
  logout,
} from "../../services/auth.service"

interface Event {
  id: string
  title: string
  venue: string
  city: string
  eventDate: string
}

type ValidationStatus =
  | "VALID"
  | "INVALID"
  | "ALREADY_USED"
  | "WRONG_EVENT"

interface ValidationResponse {
  result: ValidationStatus
  message: string

  ticket?: {
    ticketNumber?: string
    usedAt?: string
  }
}

export function GateValidation() {
  const navigate = useNavigate()

  const [events, setEvents] =
    useState<Event[]>([])

  const [city, setCity] =
    useState("")

  const [eventId, setEventId] =
    useState("")

  const [manualCode, setManualCode] =
    useState("")

  const [
    validation,
    setValidation,
  ] = useState<ValidationResponse | null>(
    null,
  )

  const [loading, setLoading] =
    useState(false)

  const [
    scannerEnabled,
    setScannerEnabled,
  ] = useState(true)

  const user = useMemo(() => getStoredUser(), [])

  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          events
            .map((event) =>
              event.city.trim(),
            )
            .filter(Boolean),
        ),
      ).sort((first, second) =>
        first.localeCompare(
          second,
          "pt-BR",
        ),
      ),
    [events],
  )

  const filteredEvents =
    useMemo(
      () =>
        events.filter(
          (event) =>
            event.city.trim() ===
            city,
        ),
      [city, events],
    )

  useEffect(() => {
    if (
      !user ||
      user.role !== "GATE"
    ) {
      navigate("/login")
      return
    }

    async function loadEvents() {
      try {
        const response =
          await api.get<{
            events: Event[]
          }>("/events")

        const loadedEvents =
          response.data.events

        setEvents(
          loadedEvents,
        )

        if (
          loadedEvents.length >
          0
        ) {
          const firstCity =
            loadedEvents[0].city.trim()

          setCity(
            firstCity,
          )

          const firstEvent =
            loadedEvents.find(
              (event) =>
                event.city.trim() ===
                firstCity,
            )

          setEventId(
            firstEvent?.id ?? "",
          )
        }
      } catch (error) {
        console.error(
          "Erro ao carregar eventos:",
          error,
        )
      }
    }

    void loadEvents()
  }, [navigate, user])

  const sendValidation =
    useCallback(
      async (
        payload:
          | {
              validationToken: string
            }
          | {
              manualCode: string
            },
      ) => {
        if (!eventId) {
          return
        }

        setLoading(true)
        setValidation(null)

        try {
          const response =
            await api.post<ValidationResponse>(
              "/gate/validate",
              {
                eventId,
                ...payload,
              },
            )

          setValidation(
            response.data,
          )
        } catch (error) {
          if (
            axios.isAxiosError(error)
          ) {
            setValidation({
              result: "INVALID",

              message:
                error.response?.data
                  ?.message ??
                "Não foi possível validar o ingresso",
            })
          }
        } finally {
          setLoading(false)
          setScannerEnabled(false)
        }
      },
      [eventId],
    )

  const handleQRScan =
    useCallback(
      (value: string) => {
        void sendValidation({
          validationToken: value,
        })
      },
      [sendValidation],
    )

  function handleCityChange(
    selectedCity: string,
  ) {
    setCity(
      selectedCity,
    )

    const firstEvent =
      events.find(
        (event) =>
          event.city.trim() ===
          selectedCity,
      )

    setEventId(
      firstEvent?.id ?? "",
    )

    setValidation(null)
    setManualCode("")
    setScannerEnabled(true)
  }

  function handleManualSubmit(
    event: FormEvent,
  ) {
    event.preventDefault()

    if (!manualCode.trim()) {
      return
    }

    void sendValidation({
      manualCode,
    })
  }

  function resetValidation() {
    setValidation(null)
    setManualCode("")
    setScannerEnabled(true)
  }

  function handleLogout() {
    logout()
    navigate("/login")
  }

  return (
    <main>
      <header>
        <div>
          <strong>
            Elite Eventos
          </strong>

          <p>Portaria</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
        >
          Sair
        </button>
      </header>

      <section>
        <h1>
          Validar ingresso
        </h1>

        <label htmlFor="city">
          Cidade
        </label>

        <select
          id="city"
          value={city}
          onChange={(event) =>
            handleCityChange(
              event.target.value,
            )
          }
        >
          {cities.map(
            (cityName) => (
              <option
                key={cityName}
                value={cityName}
              >
                {cityName}
              </option>
            ),
          )}
        </select>

        <label htmlFor="event">
          Evento
        </label>

        <select
          id="event"
          value={eventId}
          onChange={(event) => {
            setEventId(
              event.target.value,
            )

            resetValidation()
          }}
          disabled={
            filteredEvents.length === 0
          }
        >
          {filteredEvents.map(
            (event) => (
              <option
                key={event.id}
                value={event.id}
              >
                {event.title} —{" "}
                {event.venue}
              </option>
            ),
          )}
        </select>
      </section>

      {!validation && (
        <>
          <section>
            <h2>
              Escanear QR Code
            </h2>

            {scannerEnabled && (
              <QRScanner
                onScan={
                  handleQRScan
                }
                disabled={loading}
              />
            )}
          </section>

          <section>
            <h2>
              Código manual
            </h2>

            <form
              onSubmit={
                handleManualSubmit
              }
            >
              <input
                type="text"
                placeholder="XXXX-XXXX-XXXX-XXXX"
                value={manualCode}
                onChange={(event) =>
                  setManualCode(
                    event.target.value,
                  )
                }
              />

              <button
                type="submit"
                disabled={
                  loading ||
                  !eventId ||
                  !manualCode.trim()
                }
              >
                {loading
                  ? "Validando..."
                  : "Validar"}
              </button>
            </form>
          </section>
        </>
      )}

      {validation && (
        <section>
          <h2>
            {validation.result ===
              "VALID" &&
              "Ingresso válido"}

            {validation.result ===
              "INVALID" &&
              "Ingresso inválido"}

            {validation.result ===
              "ALREADY_USED" &&
              "Ingresso já utilizado"}

            {validation.result ===
              "WRONG_EVENT" &&
              "Evento incorreto"}
          </h2>

          <p>
            {validation.message}
          </p>

          {validation.ticket
            ?.ticketNumber && (
            <p>
              Ingresso:{" "}
              {
                validation.ticket
                  .ticketNumber
              }
            </p>
          )}

          <button
            type="button"
            onClick={resetValidation}
          >
            Validar próximo
          </button>
        </section>
      )}
    </main>
  )
}
