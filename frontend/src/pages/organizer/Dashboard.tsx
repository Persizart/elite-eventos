import { Link } from "react-router-dom"

import { OrganizerShell } from "../../components/organizer/OrganizerShell"
import { DashboardSide, EventsPanel } from "./dashboard/DashboardSections"
import { useOrganizerDashboard } from "./dashboard/useOrganizerDashboard"
import "./Organizer.css"

export function OrganizerDashboard() {
  const dashboard = useOrganizerDashboard()
  if (!dashboard.user || dashboard.user.role !== "ORGANIZER") return null

  return (
    <OrganizerShell active="home">
      <section className="organizer-page-heading">
        <div>
          <span className="organizer-page-heading__eyebrow">CENTRAL DE OPERAÇÕES</span>
          <h1>Olá, {dashboard.user.name.split(" ")[0]}.</h1>
          <p>Acompanhe sua operação e mantenha a programação em dia.</p>
        </div>
        <div className="organizer-page-heading__actions">
          <Link to="/events" className="organizer-secondary-button">
            Página pública
          </Link>
          <Link to="/organizer/events/new" className="organizer-primary-button">
            Criar evento
          </Link>
        </div>
      </section>
      {dashboard.error && (
        <div className="organizer-alert" role="alert">
          {dashboard.error}
        </div>
      )}
      <div className="organizer-dashboard-grid">
        <EventsPanel
          events={dashboard.events}
          loading={dashboard.loading}
          publishingId={dashboard.publishingId}
          managingId={dashboard.managingId}
          onPublish={(id) => void dashboard.publish(id)}
          onCancel={(event) => void dashboard.cancel(event)}
          onDelete={(event) => void dashboard.deleteDraft(event)}
        />
        <DashboardSide events={dashboard.nextEvents} />
      </div>
    </OrganizerShell>
  )
}
