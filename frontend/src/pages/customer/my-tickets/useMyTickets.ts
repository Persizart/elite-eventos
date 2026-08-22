import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

import { getStoredUser, logout } from "../../../services/auth.service"
import { createTicketShareLink, getMyTickets } from "../../../services/tickets.service"
import type { CustomerTicket } from "../../../services/tickets.service"
import { getTicketTab } from "./ticketModel"
import type { TicketTab } from "./ticketModel"

export function useMyTickets() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const [tickets, setTickets] = useState<CustomerTicket[]>([])
  const [activeTab, setActiveTab] = useState<TicketTab>("ACTIVE")
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null)
  const [shareLinks, setShareLinks] = useState<Record<string, string>>({})
  const [sharingId, setSharingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const storedUser = getStoredUser()
    if (!storedUser || storedUser.role !== "CUSTOMER") {
      navigate("/login")
      return
    }
    let active = true
    getMyTickets()
      .then((result) => active && setTickets(result))
      .catch(() => active && setError("Não foi possível carregar seus ingressos."))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [navigate])

  const filteredTickets = useMemo(
    () => tickets.filter((ticket) => getTicketTab(ticket) === activeTab),
    [activeTab, tickets],
  )

  function handleLogout() {
    logout()
    navigate("/events")
  }

  function toggleDetails(ticketId: string) {
    setExpandedTicketId((current) => (current === ticketId ? null : ticketId))
  }

  async function share(ticketId: string) {
    setSharingId(ticketId)
    setError("")
    try {
      const result = await createTicketShareLink(ticketId)
      const url = `${window.location.origin}/shared-tickets/${result.shareToken}`
      setShareLinks((current) => ({ ...current, [ticketId]: url }))
      await navigator.clipboard.writeText(url).catch(() => undefined)
    } catch (caught) {
      setError(
        axios.isAxiosError(caught)
          ? (caught.response?.data?.message ?? "Não foi possível gerar o link.")
          : "Não foi possível gerar o link.",
      )
    } finally {
      setSharingId(null)
    }
  }

  async function copy(ticketId: string) {
    const link = shareLinks[ticketId]
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      setError("Não foi possível copiar o link.")
    }
  }

  return {
    user,
    activeTab,
    setActiveTab,
    expandedTicketId,
    shareLinks,
    sharingId,
    loading,
    error,
    filteredTickets,
    handleLogout,
    toggleDetails,
    share,
    copy,
  }
}
