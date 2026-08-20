import type {
  ReactNode,
} from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import {
  getStoredUser,
  logout,
} from "../../services/auth.service"

interface OrganizerShellProps {
  children: ReactNode
  active: "home" | "events" | "create"
}

type IconName =
  | "home"
  | "plus"
  | "globe"
  | "logout"

function OrganizerIcon({
  name,
}: {
  name: IconName
}) {
  if (name === "home") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3.5 10.4 12 3.8l8.5 6.6v9.1a1 1 0 0 1-1 1h-5.2v-6.2H9.7v6.2H4.5a1 1 0 0 1-1-1Z" />
      </svg>
    )
  }

  if (name === "plus") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    )
  }

  if (name === "globe") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.8 12h16.4M12 3.5c2.2 2.5 3.3 5.3 3.3 8.5S14.2 18 12 20.5C9.8 18 8.7 15.2 8.7 12S9.8 6 12 3.5Z" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" />
      <path d="M14 8l4 4-4 4M18 12H9" />
    </svg>
  )
}

export function OrganizerShell({
  children,
  active,
}: OrganizerShellProps) {
  const navigate = useNavigate()
  const user = getStoredUser()

  function handleLogout() {
    logout()
    navigate("/login")
  }

  const initials =
    user?.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "OR"

  return (
    <div className="organizer-shell">
      <aside className="organizer-sidebar">
        <div className="organizer-sidebar__section-label">
          PAINEL DO ORGANIZADOR
        </div>

        <nav className="organizer-sidebar__nav">
          <Link
            to="/organizer"
            className={
              active === "home"
                ? "organizer-nav-link is-active"
                : "organizer-nav-link"
            }
          >
            <OrganizerIcon name="home" />
            <span>Início</span>
          </Link>

          <Link
            to="/organizer/events/new"
            className={
              active === "create"
                ? "organizer-nav-link is-active"
                : "organizer-nav-link"
            }
          >
            <OrganizerIcon name="plus" />
            <span>Criar evento</span>
          </Link>

          <Link
            to="/events"
            className="organizer-nav-link"
          >
            <OrganizerIcon name="globe" />
            <span>Página pública</span>
          </Link>
        </nav>

        <div className="organizer-sidebar__bottom">
          <button
            type="button"
            className="organizer-nav-link organizer-nav-link--button"
            onClick={handleLogout}
          >
            <OrganizerIcon name="logout" />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>

      <div className="organizer-main">
        <header className="organizer-topbar">
          <div className="organizer-topbar__label">
            Área do organizador
          </div>

          <div className="organizer-profile">
            <span className="organizer-profile__avatar">
              {initials}
            </span>

            <div className="organizer-profile__copy">
              <strong>{user?.name}</strong>
              <span>Organizador</span>
            </div>
          </div>
        </header>

        <div className="organizer-content">
          {children}
        </div>
      </div>
    </div>
  )
}