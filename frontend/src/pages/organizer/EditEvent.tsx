import {
  useEffect,
  useMemo,
  useState,
} from "react"

import type {
  FormEvent,
} from "react"

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom"

import axios from "axios"

import {
  OrganizerShell,
} from "../../components/organizer/OrganizerShell"

import {
  getOrganizerEvents,
} from "../../services/organizer.service"

import {
  updateManagedOrganizerEvent,
} from "../../services/organizer-management.service"

import type {
  OrganizerEvent,
} from "../../services/organizer.service"

import {
  getStoredUser,
} from "../../services/auth.service"

import "./Organizer.css"

function toDateTimeLocal(
  value: string,
) {
  const date = new Date(value)

  const offset =
    date.getTimezoneOffset() *
    60 *
    1000

  return new Date(
    date.getTime() - offset,
  )
    .toISOString()
    .slice(0, 16)
}

export function EditEvent() {
  const { id } = useParams()
  const navigate = useNavigate()

  const user = useMemo(
    () => getStoredUser(),
    [],
  )

  const [event, setEvent] =
    useState<OrganizerEvent | null>(null)

  const [venue, setVenue] =
    useState("")

  const [city, setCity] =
    useState("")

  const [eventDate, setEventDate] =
    useState("")

  const [price, setPrice] =
    useState("")

  const [capacity, setCapacity] =
    useState("")

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)

  const [error, setError] =
    useState("")

  useEffect(() => {
    if (
      !user ||
      user.role !== "ORGANIZER"
    ) {
      navigate("/login")
      return
    }

    if (!id) {
      navigate("/organizer")
      return
    }

    async function loadEvent() {
      try {
        const events =
          await getOrganizerEvents()

        const found = events.find(
          (event) => event.id === id,
        )

        if (!found) {
          setError(
            "Evento não encontrado.",
          )
          return
        }

        if (
          found.status !== "DRAFT" &&
          found.status !== "PUBLISHED"
        ) {
          setError(
            "Este evento não pode mais ser editado.",
          )
          return
        }

        setEvent(found)
        setVenue(found.venue)
        setCity(found.city)
        setEventDate(
          toDateTimeLocal(found.eventDate),
        )
        setPrice(String(found.price))
        setCapacity(String(found.capacity))
      } catch {
        setError(
          "Não foi possível carregar o evento.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadEvent()
  }, [id, navigate, user])

  async function handleSubmit(
    formEvent: FormEvent,
  ) {
    formEvent.preventDefault()

    if (!event || !id) {
      return
    }

    setSaving(true)
    setError("")

    try {
      await updateManagedOrganizerEvent(
        id,
        {
          venue: venue.trim(),
          city: city.trim(),
          eventDate,
          price: Number(price),
          capacity: Number(capacity),
        },
      )

      navigate("/organizer")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ??
            "Não foi possível salvar o evento.",
        )
      } else {
        setError(
          "Não foi possível salvar o evento.",
        )
      }
    } finally {
      setSaving(false)
    }
  }

  if (
    !user ||
    user.role !== "ORGANIZER"
  ) {
    return null
  }

  if (loading) {
    return (
      <OrganizerShell active="events">
        <div className="organizer-state-card">
          Carregando evento...
        </div>
      </OrganizerShell>
    )
  }

  if (error && !event) {
    return (
      <OrganizerShell active="events">
        <div className="organizer-state-card">
          <h2>Não foi possível editar</h2>
          <p role="alert">{error}</p>
          <Link
            to="/organizer"
            className="organizer-primary-button"
          >
            Voltar ao painel
          </Link>
        </div>
      </OrganizerShell>
    )
  }

  if (!event) {
    return null
  }

  return (
    <OrganizerShell active="events">
      <section className="organizer-page-heading">
        <div>
          <h1>Editar evento</h1>
          <p>
            {event.status === "PUBLISHED"
              ? "Atualize os dados da sessão publicada."
              : "Ajuste os dados da sessão antes de publicar o evento."}
          </p>
        </div>

        <Link
          to="/organizer"
          className="organizer-secondary-button"
        >
          Cancelar
        </Link>
      </section>

      <div className="organizer-edit-layout">
        <aside className="organizer-panel organizer-edit-summary">
          <div className="organizer-edit-summary__poster">
            {event.posterUrl ? (
              <img
                src={event.posterUrl}
                alt={event.title}
              />
            ) : (
              <span>E</span>
            )}
          </div>

          <span
            className={`organizer-status organizer-status--${event.status.toLowerCase()}`}
          >
            {event.status === "PUBLISHED"
              ? "Publicado"
              : "Rascunho"}
          </span>

          <h2>{event.title}</h2>

          <p>
            O conteúdo do filme vem da TMDb.
            Nesta tela você altera somente os
            dados da sessão.
          </p>

          {event.status === "PUBLISHED" && (
            <p className="organizer-edit-summary__notice">
              Alterações feitas aqui afetam a página pública do evento.
            </p>
          )}
        </aside>

        <section className="organizer-panel organizer-form-panel">
          <div className="organizer-form-step">
            <div>
              <h2>Dados da sessão</h2>
              <p>
                Revise local, data, preço e capacidade.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="organizer-event-form"
          >
            <div className="organizer-form-grid">
              <div className="organizer-field">
                <label htmlFor="venue">
                  Local
                </label>
                <input
                  id="venue"
                  value={venue}
                  onChange={(event) =>
                    setVenue(event.target.value)
                  }
                  required
                />
              </div>

              <div className="organizer-field">
                <label htmlFor="city">
                  Cidade
                </label>
                <input
                  id="city"
                  value={city}
                  onChange={(event) =>
                    setCity(event.target.value)
                  }
                  required
                />
              </div>

              <div className="organizer-field">
                <label htmlFor="eventDate">
                  Data e horário
                </label>
                <input
                  id="eventDate"
                  type="datetime-local"
                  value={eventDate}
                  onChange={(event) =>
                    setEventDate(event.target.value)
                  }
                  required
                />
              </div>

              <div className="organizer-field">
                <label htmlFor="price">
                  Preço
                </label>
                <input
                  id="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) =>
                    setPrice(event.target.value)
                  }
                  required
                />
              </div>

              <div className="organizer-field organizer-field--full">
                <label htmlFor="capacity">
                  Capacidade
                </label>
                <input
                  id="capacity"
                  type="number"
                  min="1"
                  step="1"
                  value={capacity}
                  onChange={(event) =>
                    setCapacity(event.target.value)
                  }
                  required
                />
              </div>
            </div>

            {error && (
              <div
                className="organizer-alert"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="organizer-form-actions">
              <Link
                to="/organizer"
                className="organizer-secondary-button"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="organizer-primary-button"
                disabled={saving}
              >
                {saving
                  ? "Salvando..."
                  : "Salvar alterações"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </OrganizerShell>
  )
}