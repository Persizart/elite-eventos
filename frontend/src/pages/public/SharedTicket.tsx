import {
  useEffect,
  useState,
} from "react"

import {
  Link,
  useParams,
} from "react-router-dom"

import {
  SiteHeader,
} from "../../components/layout/SiteHeader"

import {
  getSharedTicket,
} from "../../services/tickets.service"

import type {
  SharedTicket as SharedTicketType,
} from "../../services/tickets.service"

function getStatusLabel(
  status: string,
) {
  if (status === "VALID") {
    return "Válido"
  }

  if (status === "USED") {
    return "Usado"
  }

  if (status === "CANCELLED") {
    return "Cancelado"
  }

  return status
}

export function SharedTicket() {
  const { shareToken } =
    useParams()

  const [
    ticket,
    setTicket,
  ] =
    useState<SharedTicketType | null>(
      null,
    )

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState("")

  useEffect(() => {
    if (!shareToken) {
      setError(
        "Link de ingresso inválido.",
      )

      setLoading(false)
      return
    }

    async function loadTicket() {
      try {
        const result =
          await getSharedTicket(
            shareToken!,
          )

        setTicket(result)
      } catch {
        setError(
          "Este ingresso não está disponível ou o link é inválido.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadTicket()
  }, [shareToken])

  return (
    <>
      <SiteHeader />

      <main className="shared-ticket-page">
        {loading && (
          <div className="state-box">
            Carregando ingresso...
          </div>
        )}

        {!loading &&
          !ticket && (
            <div className="state-box state-box--error">
              <strong>
                Ingresso indisponível
              </strong>

              <p>
                {error}
              </p>

              <Link
                to="/events"
                className="primary-link"
              >
                Ver eventos
              </Link>
            </div>
          )}

        {ticket && (
          <>
            <header className="shared-ticket-heading">
              <span>
                INGRESSO COMPARTILHADO
              </span>

              <h1>
                {
                  ticket.event
                    .title
                }
              </h1>
            </header>

            <article className="shared-ticket-card">
              <div className="shared-ticket-card__poster">
                {ticket.event
                  .posterUrl ? (
                  <img
                    src={
                      ticket.event
                        .posterUrl
                    }
                    alt={
                      ticket.event
                        .title
                    }
                  />
                ) : (
                  <div>
                    Elite
                  </div>
                )}
              </div>

              <div className="shared-ticket-card__info">
                <span className="ticket-status ticket-status--valid">
                  {getStatusLabel(
                    ticket.status,
                  )}
                </span>

                <h2>
                  {
                    ticket.event
                      .title
                  }
                </h2>

                <p>
                  {
                    ticket.event
                      .venue
                  }
                </p>

                <p>
                  {
                    ticket.event
                      .city
                  }
                </p>

                <p>
                  {new Date(
                    ticket.event
                      .eventDate,
                  ).toLocaleString(
                    "pt-BR",
                  )}
                </p>

                <div className="ticket-separator" />

                <span className="ticket-label">
                  INGRESSO
                </span>

                <strong className="ticket-number">
                  {
                    ticket.ticketNumber
                  }
                </strong>

                <span className="ticket-label">
                  CÓDIGO MANUAL
                </span>

                <code className="ticket-manual-code">
                  {
                    ticket.manualCode
                  }
                </code>
              </div>

              <div className="shared-ticket-card__qr">
                <img
                  src={
                    ticket.qrCodeDataUrl
                  }
                  alt="QR Code de validação"
                />

                <p>
                  Apresente este código
                  na portaria.
                </p>
              </div>
            </article>

            <p className="shared-security-note">
              O ingresso é validado
              pelo servidor e só pode
              ser utilizado uma vez.
            </p>
          </>
        )}
      </main>
    </>
  )
}