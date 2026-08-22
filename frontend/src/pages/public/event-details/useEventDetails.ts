import { useEffect, useState } from "react"
import { getEventById } from "../../../services/events.service"
import type { EventDetails } from "../../../services/events.service"

interface State {
  event: EventDetails | null
  loading: boolean
  error: string
}

export function useEventDetails(id: string | undefined): State {
  const [state, setState] = useState<State>({
    event: null,
    loading: Boolean(id),
    error: id ? "" : "Evento não encontrado.",
  })

  useEffect(() => {
    if (!id) return
    let active = true
    getEventById(id)
      .then((event) => active && setState({ event, loading: false, error: "" }))
      .catch(() => active && setState({ event: null, loading: false, error: "Não foi possível carregar o evento." }))
    return () => {
      active = false
    }
  }, [id])

  return state
}
