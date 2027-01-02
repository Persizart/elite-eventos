import { useEffect, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import initial from "../../data/initial-events.json"
import { getEvents, type EventSummary } from "../../services/events.service"
import { FeaturedCarousel } from "../../components/events/FeaturedCarousel"
import "./Login.css"

function LoginEvents() {
  const [events, setEvents] = useState<EventSummary[]>(() =>
    initial.filter((e) => Date.parse(e.eventDate) > Date.now()),
  )
  useEffect(() => {
    let alive = true
    getEvents()
      .then((rows) => {
        if (alive) setEvents(rows)
      })
      .catch(() => {
        /* Keep the last public schedule available. */
      })
    return () => {
      alive = false
    }
  }, [])
  const slides = events
    .filter((event) => event.posterUrl && !/^taxi driver\b/i.test(event.title.trim()))
    .sort((a, b) => Number(/^batman\b/i.test(b.title.trim())) - Number(/^batman\b/i.test(a.title.trim())))
    .slice(0, 6)
  return <FeaturedCarousel events={slides} compact />
}

export function AccountLayout({ register = false, children }: { register?: boolean; children: ReactNode }) {
  return (
    <div className="account-screen">
      <LoginEvents />
      <header>
        <Link to="/events" className="account-brand">
          <img src="/ticket-p.svg" width="42" height="38" alt="" />
          Persi Eventos
        </Link>
      </header>
      <div className="account-stage">
        <p className="account-message">
          {register
            ? "Crie sua conta e tenha seus ingressos sempre à mão."
            : "Seus ingressos e suas próximas sessões em um só lugar."}
        </p>
        <section className="account-box" aria-labelledby="account-title">
          <h1 id="account-title">{register ? "Vamos começar?" : "Que bom te ver!"}</h1>
          <p>{register ? "Preencha os dados para criar sua conta." : "Entre com seu e-mail e sua senha."}</p>
          {children}
          <div className="account-switch">
            {register ? "Já é cadastrado?" : "Ainda não tem uma conta?"}{" "}
            <Link to={register ? "/login" : "/register"}>{register ? "Entrar" : "Criar conta"}</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
