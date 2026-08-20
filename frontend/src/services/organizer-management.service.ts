import {
  api,
} from "./api"

import type {
  OrganizerEvent,
} from "./organizer.service"

interface ManagedEventInput {
  venue: string
  city: string
  eventDate: string
  price: number
  capacity: number
}

interface EventResponse {
  event: OrganizerEvent
}

export async function updateManagedOrganizerEvent(
  eventId: string,
  input: ManagedEventInput,
) {
  const response =
    await api.patch<EventResponse>(
      `/events/${eventId}/manage`,
      input,
    )

  return response.data
}

export async function cancelOrganizerEvent(
  eventId: string,
) {
  const response =
    await api.patch<EventResponse>(
      `/events/${eventId}/cancel`,
    )

  return response.data
}

export async function deleteOrganizerDraft(
  eventId: string,
) {
  await api.delete(
    `/events/${eventId}/manage`,
  )
}