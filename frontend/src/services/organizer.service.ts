import { api } from "./api"

export type OrganizerEventStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "CANCELLED"
  | "FINISHED"

export interface OrganizerEvent {
  id: string
  organizerId: string

  catalogSource: "TMDB" | "TICKETMASTER"
  externalId: string

  title: string
  description: string | null
  posterUrl: string | null

  venue: string
  city: string
  eventDate: string

  price: string

  capacity: number
  availableCapacity: number

  status: OrganizerEventStatus

  createdAt: string
  updatedAt: string
}

export interface CreateEventPayload {
  externalId: string
  venue: string
  city: string
  eventDate: string
  price: number
  capacity: number
}

export interface UpdateEventPayload {
  venue?: string
  city?: string
  eventDate?: string
  price?: number
  capacity?: number
}

export async function getOrganizerEvents() {
  const response = await api.get<{
    events: OrganizerEvent[]
  }>("/events/mine")

  return response.data.events
}

export async function createOrganizerEvent(
  payload: CreateEventPayload,
) {
  const response = await api.post<{
    event: OrganizerEvent
  }>("/events", payload)

  return response.data.event
}

export async function updateOrganizerEvent(
  id: string,
  payload: UpdateEventPayload,
) {
  const response = await api.patch<{
    event: OrganizerEvent
  }>(`/events/${id}`, payload)

  return response.data.event
}

export async function publishOrganizerEvent(
  id: string,
) {
  const response = await api.patch<{
    message: string
    event: OrganizerEvent
  }>(`/events/${id}/publish`)

  return response.data
}