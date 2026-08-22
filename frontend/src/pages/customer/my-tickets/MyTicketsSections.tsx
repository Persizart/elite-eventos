import { Link } from "react-router-dom"

import type { CustomerTicket } from "../../../services/tickets.service"
import { formatNumericDate, formatTime, getHighQualityImage } from "../../../utils/formatters"
import { getStatusClass, getStatusLabel } from "./ticketModel"
import type { TicketTab } from "./ticketModel"

const BackIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
)
const TicketIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5V9a3 3 0 0 0 0 6v1.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V15a3 3 0 0 0 0-6V7.5Z" />
    <path d="M12 8v8" />
  </svg>
)
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M8 3v4M16 3v4M3 10h18" />
  </svg>
)
const LocationIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

export function TicketsHeader({ name }: { name?: string }) {
  return (
    <header className="my-tickets-topbar">
      <Link to="/events" className="my-tickets-brand">
        <span className="my-tickets-brand__mark">E</span>
        <span>Elite Eventos</span>
      </Link>
      <div className="my-tickets-topbar__account">
        <div className="my-tickets-avatar">{name?.charAt(0).toUpperCase() ?? "E"}</div>
        <span>Olá, {name?.split(" ")[0] ?? "cliente"}</span>
      </div>
    </header>
  )
}

export function TicketsSidebar({ name, email, onLogout }: { name?: string; email?: string; onLogout: () => void }) {
  return (
    <aside className="my-tickets-sidebar">
      <Link to="/events" className="my-tickets-back">
        <BackIcon />
        Voltar para a página principal
      </Link>
      <div className="my-tickets-user">
        <h2>Olá, {name?.split(" ")[0] ?? "cliente"} :)</h2>
        <p>Essa é a sua conta.</p>
        <div className="my-tickets-user__email">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m4 7 8 6 8-6" />
          </svg>
          <span>{email}</span>
        </div>
      </div>
      <nav className="my-tickets-menu">
        <Link to="/my-tickets" className="my-tickets-menu__item is-active">
          <TicketIcon />
          Meus ingressos
        </Link>
        <Link to="/events" className="my-tickets-menu__item">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <path d="m10 9 5 3-5 3V9Z" />
          </svg>
          Eventos
        </Link>
      </nav>
      <button type="button" className="my-tickets-logout" onClick={onLogout}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" />
        </svg>
        Sair
      </button>
    </aside>
  )
}

export function TicketTabs({ active, onChange }: { active: TicketTab; onChange: (tab: TicketTab) => void }) {
  const tabs: Array<{ id: TicketTab; label: string }> = [
    { id: "ACTIVE", label: "Ativos" },
    { id: "HISTORY", label: "Histórico" },
    { id: "CANCELLED", label: "Cancelados" },
  ]
  return (
    <div className="my-tickets-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={active === tab.id ? "is-active" : ""}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

interface TicketCardProps {
  ticket: CustomerTicket
  expanded: boolean
  shareLink?: string
  sharing: boolean
  onToggle: () => void
  onShare: () => void
  onCopy: () => void
}

export function TicketCard({ ticket, expanded, shareLink, sharing, onToggle, onShare, onCopy }: TicketCardProps) {
  const image = getHighQualityImage(ticket.event.posterUrl)
  return (
    <article className={expanded ? "my-ticket-order is-expanded" : "my-ticket-order"}>
      <div className="my-ticket-order__code">
        <span>Código do ingresso:</span>
        <strong>{ticket.ticketNumber}</strong>
      </div>
      <div className="my-ticket-order__summary">
        <div className="my-ticket-order__poster">
          {image ? (
            <img src={image} alt={ticket.event.title} />
          ) : (
            <div className="my-ticket-order__poster-placeholder">E</div>
          )}
        </div>
        <div className="my-ticket-order__info">
          <h2>{ticket.event.title}</h2>
          <div className="my-ticket-order__meta">
            <div>
              <CalendarIcon />
              <span>
                {formatNumericDate(ticket.event.eventDate)}
                <b />
                {formatTime(ticket.event.eventDate)}
              </span>
            </div>
            <div>
              <LocationIcon />
              <span>{ticket.event.venue}</span>
            </div>
            <div>
              <TicketIcon />
              <span>{ticket.event.city}</span>
            </div>
          </div>
          <div className="my-ticket-order__badges">
            <span className={`my-ticket-status ${getStatusClass(ticket)}`}>{getStatusLabel(ticket)}</span>
          </div>
        </div>
        <button type="button" className="my-ticket-details-button" onClick={onToggle}>
          <span>{expanded ? "Ocultar detalhes" : "Ver detalhes"}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
      </div>
      {expanded && (
        <div className="my-ticket-order__details">
          <div className="my-ticket-access">
            <div>
              <span>Código manual</span>
              <strong>{ticket.manualCode}</strong>
            </div>
            <div>
              <span>Ingresso</span>
              <strong>{ticket.ticketNumber}</strong>
            </div>
          </div>
          <div className="my-ticket-qr">
            <img src={ticket.qrCodeDataUrl} alt={`QR Code do ingresso ${ticket.ticketNumber}`} />
            <span>Apresente este código na entrada</span>
          </div>
          <div className="my-ticket-share">
            {!shareLink ? (
              <button type="button" disabled={sharing} onClick={onShare}>
                {sharing ? "Gerando..." : "Compartilhar ingresso"}
              </button>
            ) : (
              <>
                <input readOnly value={shareLink} />
                <button type="button" onClick={onCopy}>
                  Copiar
                </button>
                <a href={shareLink} target="_blank" rel="noreferrer">
                  Abrir
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
