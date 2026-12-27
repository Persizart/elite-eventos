import { Link, useNavigate } from "react-router-dom"

import { getStoredUser } from "../../services/auth.service"

export function SiteHeader({ cities = false }: { cities?: boolean } = {}) {
  const navigate = useNavigate()

  const user = getStoredUser()

  function handleProfile() {
    if (!user) {
      navigate("/login")
      return
    }

    if (user.role === "CUSTOMER") {
      navigate("/my-tickets")
      return
    }

    if (user.role === "ORGANIZER") {
      navigate("/organizer")
      return
    }

    if (user.role === "GATE") {
      navigate("/gate")
      return
    }

    navigate("/events")
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/events" className="site-brand" aria-label="Persi Eventos">
          <span className="site-brand__mark" aria-hidden="true">
            <span>P</span>
          </span>

          <span className="site-brand__text">Persi Eventos</span>
        </Link>

        <nav className="site-nav">
          <Link to="/events" className="site-nav__link">
            Explorar
          </Link>
          {cities && (
            <button
              className="city-link"
              type="button"
              onClick={() => document.querySelector<HTMLButtonElement>("#location-filter button")?.click()}
            >
              Cidades
            </button>
          )}
          {!user && (
            <Link to="/my-tickets" className="site-nav__link">
              Meus ingressos
            </Link>
          )}

          {user?.role === "ORGANIZER" && (
            <>
              <Link to="/organizer/events/new" className="site-nav__link">
                Criar evento
              </Link>

              <Link to="/organizer" className="site-nav__link">
                Meus eventos
              </Link>
            </>
          )}

          {user?.role === "CUSTOMER" && (
            <Link to="/my-tickets" className="site-nav__link">
              Meus ingressos
            </Link>
          )}

          {user?.role === "GATE" && (
            <Link to="/gate" className="site-nav__link">
              Portaria
            </Link>
          )}

          {!user ? (
            <Link to="/login" className="site-login-link">
              Entrar
            </Link>
          ) : (
            <button
              type="button"
              className="site-profile"
              onClick={handleProfile}
              title="Abrir minha conta"
              aria-label="Abrir minha conta"
            >
              {user.name.charAt(0).toUpperCase()}
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
