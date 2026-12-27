import { Link } from "react-router-dom"

import { TicketCard, TicketTabs, TicketsHeader, TicketsSidebar } from "./my-tickets/MyTicketsSections"
import { useMyTickets } from "./my-tickets/useMyTickets"
import "./MyTickets.css"

export function MyTickets() {
  const tickets = useMyTickets()

  return (
    <div className="my-tickets-page">
      <TicketsHeader name={tickets.user?.name} />
      <div className="my-tickets-layout">
        <TicketsSidebar name={tickets.user?.name} email={tickets.user?.email} onLogout={tickets.handleLogout} />
        <main className="my-tickets-content">
          <section className="my-tickets-heading">
            <strong>Minha conta / Ingressos</strong>
            <h1>Meus ingressos</h1>
            <p>Seus ingressos e eventos em um só lugar.</p>
          </section>
          <TicketTabs active={tickets.activeTab} onChange={tickets.setActiveTab} />
          {tickets.loading && <div className="my-tickets-state">Carregando ingressos...</div>}
          {tickets.error && <div className="my-tickets-error">{tickets.error}</div>}
          {!tickets.loading && tickets.filteredTickets.length === 0 && (
            <div className="my-tickets-empty">
              <h2>Nenhum ingresso nesta categoria</h2>
              <p>Seus ingressos aparecerão aqui quando estiverem disponíveis.</p>
              {tickets.activeTab === "ACTIVE" && <Link to="/events">Explorar eventos</Link>}
            </div>
          )}
          <section className="my-tickets-orders">
            {tickets.filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                expanded={tickets.expandedTicketId === ticket.id}
                shareLink={tickets.shareLinks[ticket.id]}
                sharing={tickets.sharingId === ticket.id}
                onToggle={() => tickets.toggleDetails(ticket.id)}
                onShare={() => void tickets.share(ticket.id)}
                onCopy={() => void tickets.copy(ticket.id)}
              />
            ))}
          </section>
        </main>
      </div>
    </div>
  )
}
