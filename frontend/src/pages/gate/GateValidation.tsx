import { useCallback, useEffect, useMemo, useState } from "react"

import type { FormEvent } from "react"

import { useNavigate } from "react-router-dom"
import axios from "axios"

import { QRScanner } from "../../components/gate/QRScanner"
import { api } from "../../services/api"

import { getStoredUser, logout } from "../../services/auth.service"

import "./GateValidation.css"

interface Event {
  id: string
  title: string
  venue: string
  city: string
  eventDate: string
}

type ValidationStatus = "VALID" | "INVALID" | "ALREADY_USED" | "WRONG_EVENT"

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

  const [events, setEvents] = useState<Event[]>([])

  const [city, setCity] = useState("")

  const [eventId, setEventId] = useState("")

  const [manualCode, setManualCode] = useState("")

  const [validation, setValidation] = useState<ValidationResponse | null>(null)

  const [loading, setLoading] = useState(false)

  const [scannerEnabled, setScannerEnabled] = useState(true)

  const user = useMemo(() => getStoredUser(), [])

  const cities = useMemo(
    () =>
      Array.from(new Set(events.map((event) => event.city.trim()).filter(Boolean))).sort((first, second) =>
        first.localeCompare(second, "pt-BR"),
      ),
    [events],
  )

  const filteredEvents = useMemo(() => events.filter((event) => event.city.trim() === city), [city, events])

  const selectedEvent = useMemo(() => events.find((event) => event.id === eventId), [eventId, events])

  useEffect(() => {
    if (!user || user.role !== "GATE") {
      navigate("/login")
      return
    }

    async function loadEvents() {
      try {
        const response = await api.get<{
          events: Event[]
        }>("/events")

        const loadedEvents = response.data.events

        setEvents(loadedEvents)

        if (loadedEvents.length > 0) {
          const firstCity = loadedEvents[0].city.trim()

          setCity(firstCity)

          const firstEvent = loadedEvents.find((event) => event.city.trim() === firstCity)

          setEventId(firstEvent?.id ?? "")
        }
      } catch (error) {
        console.error("Erro ao carregar eventos:", error)
      }
    }

    void loadEvents()
  }, [navigate, user])

  const sendValidation = useCallback(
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
        const response = await api.post<ValidationResponse>("/gate/validate", {
          eventId,
          ...payload,
        })

        setValidation(response.data)
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setValidation({
            result: "INVALID",

            message: error.response?.data?.message ?? "Não foi possível validar o ingresso",
          })
        }
      } finally {
        setLoading(false)
        setScannerEnabled(false)
      }
    },
    [eventId],
  )

  const handleQRScan = useCallback(
    (value: string) => {
      void sendValidation({
        validationToken: value,
      })
    },
    [sendValidation],
  )

  function handleCityChange(selectedCity: string) {
    setCity(selectedCity)

    const firstEvent = events.find((event) => event.city.trim() === selectedCity)

    setEventId(firstEvent?.id ?? "")

    setValidation(null)
    setManualCode("")
    setScannerEnabled(true)
  }

  function handleManualSubmit(event: FormEvent) {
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
    <main className="gate-shell">
      <header className="gate-header">
        <div className="gate-header__inner">
          <div className="gate-brand">
            <span>P</span>
            <div>
              <strong>Persi Eventos</strong>
              <small>Operação de acesso</small>
            </div>
          </div>
          <div className="gate-operator">
            <span className="gate-operator__status">Sistema online</span>
            <div>
              <strong>{user?.name}</strong>
              <small>Equipe de portaria</small>
            </div>
            <button type="button" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="gate-content">
        <section className="gate-heading">
          <div>
            <span>CONTROLE DE ACESSO</span>
            <h1>Validar ingresso</h1>
            <p>Aponte a câmera para o QR Code ou informe o código do ingresso.</p>
          </div>
          <div className="gate-live">
            <i />
            <span>
              <strong>Leitura ativa</strong>
              <small>Aguardando ingresso</small>
            </span>
          </div>
        </section>

        <section className="gate-event-panel">
          <div className="gate-field">
            <label htmlFor="city">Cidade da operação</label>
            <select id="city" value={city} onChange={(event) => handleCityChange(event.target.value)}>
              {cities.map((cityName) => (
                <option key={cityName} value={cityName}>
                  {cityName}
                </option>
              ))}
            </select>
          </div>
          <div className="gate-field gate-field--event">
            <label htmlFor="event">Evento em atendimento</label>
            <select
              id="event"
              value={eventId}
              onChange={(event) => {
                setEventId(event.target.value)
                resetValidation()
              }}
              disabled={filteredEvents.length === 0}
            >
              {filteredEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title} — {event.venue}
                </option>
              ))}
            </select>
          </div>
          {selectedEvent && (
            <div className="gate-event-summary">
              <span>Evento selecionado</span>
              <strong>{selectedEvent.title}</strong>
              <small>
                {new Date(selectedEvent.eventDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "long" })} ·{" "}
                {selectedEvent.venue}
              </small>
            </div>
          )}
        </section>

        {!validation && (
          <div className="gate-validation-grid">
            <section className="gate-camera-panel">
              <header>
                <div>
                  <span>01</span>
                  <div>
                    <h2>Escaneamento</h2>
                    <p>Posicione o código dentro da área indicada.</p>
                  </div>
                </div>
                <small>Câmera segura</small>
              </header>
              {scannerEnabled && <QRScanner onScan={handleQRScan} disabled={loading} />}
            </section>
            <aside className="gate-manual-panel">
              <span className="gate-panel-number">02</span>
              <h2>Código manual</h2>
              <p>Use esta opção quando a câmera não conseguir identificar o QR Code.</p>
              <form onSubmit={handleManualSubmit}>
                <label htmlFor="manual-code">Código do ingresso</label>
                <input
                  id="manual-code"
                  type="text"
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={manualCode}
                  onChange={(event) => setManualCode(event.target.value)}
                />
                <button type="submit" disabled={loading || !eventId || !manualCode.trim()}>
                  {loading ? "Validando..." : "Validar ingresso"}
                </button>
              </form>
              <div className="gate-manual-panel__tip">
                <strong>Antes de liberar a entrada</strong>
                <span>Confirme o evento selecionado e aguarde o retorno de validação.</span>
              </div>
            </aside>
          </div>
        )}

        {validation && (
          <section className={`gate-result gate-result--${validation.result.toLowerCase()}`}>
            <div className="gate-result__icon">{validation.result === "VALID" ? "✓" : "!"}</div>
            <span>RESULTADO DA VALIDAÇÃO</span>
            <h2>
              {validation.result === "VALID" && "Ingresso válido"}
              {validation.result === "INVALID" && "Ingresso inválido"}
              {validation.result === "ALREADY_USED" && "Ingresso já utilizado"}
              {validation.result === "WRONG_EVENT" && "Evento incorreto"}
            </h2>
            <p>{validation.message}</p>
            {validation.ticket?.ticketNumber && (
              <small>
                Ingresso <strong>{validation.ticket.ticketNumber}</strong>
              </small>
            )}
            <button type="button" onClick={resetValidation}>
              Validar próximo ingresso
            </button>
          </section>
        )}
      </div>
    </main>
  )
}
