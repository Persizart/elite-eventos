import { api } from "./api"

export interface EventSummary {
  id: string
  title: string
  description: string | null
  posterUrl: string | null
  venue: string
  city: string
  eventDate: string
  price: string
  capacity: number
  availableCapacity: number
}

export interface EventDetails extends EventSummary {
  organizer: {
    name: string
  }
}

export async function getEvents(
  search?: string,
) {
  const response = await api.get<{
    events: EventSummary[]
  }>("/events", {
    params: search
      ? {
          q: search,
        }
      : undefined,
  })

  return response.data.events
}

export async function getEventById(
  id: string,
) {
  const response = await api.get<{
    event: EventDetails
  }>(`/events/${id}`)

  return response.data.event
}