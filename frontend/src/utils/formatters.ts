const fullDate = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })
const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" })
const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long" })
const day = new Intl.DateTimeFormat("pt-BR", { day: "2-digit" })
const month = new Intl.DateTimeFormat("pt-BR", { month: "short" })
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const numericDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })

export const formatFullDate = (value: string) => fullDate.format(new Date(value))
export const formatTime = (value: string) => time.format(new Date(value))
export const formatShortWeekday = (value: string) => weekday.format(new Date(value)).toUpperCase()
export const formatPrice = (value: string | number) => currency.format(Number(value))
export const formatNumericDate = (value: string) => numericDate.format(new Date(value))

export function formatDayMonth(value: string) {
  const date = new Date(value)
  return `${day.format(date)} ${month.format(date).replace(".", "").toUpperCase()}`
}

export function getHighQualityImage(url: string | null) {
  if (!url) return null
  return url.includes("image.tmdb.org/t/p/") ? url.replace(/\/t\/p\/[^/]+\//, "/t/p/w500/") : url
}

export function posterSources(url: string | null) {
  const base = getHighQualityImage(url)
  if (!base?.startsWith("https://image.tmdb.org/t/p/w500/")) return undefined
  return [
    base + " 500w",
    base.replace("/w500/", "/w780/") + " 780w",
    base.replace("/w500/", "/original/") + " 1280w",
  ].join(", ")
}
