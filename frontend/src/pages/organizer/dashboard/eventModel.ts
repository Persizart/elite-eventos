import { formatFullDate, formatTime } from "../../../utils/formatters"

export function getOrganizerStatusLabel(status: string) {
  if (status === "PUBLISHED") return "Publicado"
  if (status === "DRAFT") return "Rascunho"
  if (status === "CANCELLED") return "Cancelado"
  if (status === "FINISHED") return "Finalizado"
  return status
}

export function formatOrganizerEventDate(value: string) {
  return { date: formatFullDate(value), time: formatTime(value) }
}
