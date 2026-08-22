import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

import { getStoredUser } from "../../../services/auth.service"
import { cancelOrganizerEvent, deleteOrganizerDraft } from "../../../services/organizer-management.service"
import { getOrganizerEvents, publishOrganizerEvent } from "../../../services/organizer.service"
import type { OrganizerEvent } from "../../../services/organizer.service"

function apiMessage(error: unknown, fallback: string) {
  return axios.isAxiosError(error) ? (error.response?.data?.message ?? fallback) : fallback
}

export function useOrganizerDashboard() {
  const navigate = useNavigate()
  const user = useMemo(() => getStoredUser(), [])
  const [events, setEvents] = useState<OrganizerEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [publishingId, setPublishingId] = useState<string | null>(null)
  const [managingId, setManagingId] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [openedAt] = useState(() => Date.now())

  useEffect(() => {
    if (!user || user.role !== "ORGANIZER") {
      navigate("/login")
      return
    }
    let active = true
    getOrganizerEvents()
      .then((result) => active && setEvents(result))
      .catch(() => active && setError("Não foi possível carregar seus eventos."))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [navigate, user])

  const nextEvents = useMemo(
    () =>
      [...events]
        .filter((event) => event.status === "PUBLISHED" && new Date(event.eventDate).getTime() >= openedAt)
        .sort((first, second) => new Date(first.eventDate).getTime() - new Date(second.eventDate).getTime())
        .slice(0, 3),
    [events, openedAt],
  )

  async function publish(eventId: string) {
    setPublishingId(eventId)
    setError("")
    try {
      const result = await publishOrganizerEvent(eventId)
      setEvents((current) => current.map((event) => (event.id === eventId ? result.event : event)))
    } catch (caught) {
      setError(apiMessage(caught, "Não foi possível publicar o evento."))
    } finally {
      setPublishingId(null)
    }
  }

  async function cancel(event: OrganizerEvent) {
    if (
      !window.confirm(
        `Cancelar "${event.title}"? O evento deixará de aparecer para novas compras e ingressos ainda válidos serão cancelados.`,
      )
    )
      return
    setManagingId(event.id)
    setError("")
    try {
      const result = await cancelOrganizerEvent(event.id)
      setEvents((current) => current.map((item) => (item.id === event.id ? result.event : item)))
    } catch (caught) {
      setError(apiMessage(caught, "Não foi possível cancelar o evento."))
    } finally {
      setManagingId(null)
    }
  }

  async function deleteDraft(event: OrganizerEvent) {
    if (!window.confirm(`Excluir definitivamente o rascunho "${event.title}"? Esta ação não pode ser desfeita.`)) return
    setManagingId(event.id)
    setError("")
    try {
      await deleteOrganizerDraft(event.id)
      setEvents((current) => current.filter((item) => item.id !== event.id))
    } catch (caught) {
      setError(apiMessage(caught, "Não foi possível excluir o rascunho."))
    } finally {
      setManagingId(null)
    }
  }

  return { user, events, nextEvents, loading, publishingId, managingId, error, publish, cancel, deleteDraft }
}
