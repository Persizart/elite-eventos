import type { Dispatch, FormEvent, SetStateAction } from "react"
import { Link } from "react-router-dom"

import type { EventDetails } from "../../../services/events.service"
import type { PaymentResult } from "../../../services/payments.service"
import type { Reservation } from "../../../services/reservations.service"
import { formatFullDate, formatPrice, formatTime, getHighQualityImage } from "../../../utils/formatters"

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

export function CheckoutHeader({ eventId }: { eventId?: string }) {
  return (
    <header className="checkout-topbar">
      <div className="checkout-topbar__inner">
        <Link to="/events" className="checkout-brand">
          <span className="checkout-brand__mark">E</span>
          <span>Elite Eventos</span>
        </Link>
        {eventId && (
          <Link to={`/events/${eventId}`} className="checkout-back">
            Voltar ao evento
          </Link>
        )}
      </div>
    </header>
  )
}

export function CheckoutResult({
  result,
  eventId,
  onApproved,
  onRetry,
}: {
  result: PaymentResult
  eventId: string
  onApproved: () => void
  onRetry: () => void
}) {
  const approved = result.payment.status === "APPROVED"
  return (
    <div className="checkout-page">
      <CheckoutHeader />
      <main className="checkout-result">
        <div className={`checkout-result__icon ${approved ? "is-approved" : "is-declined"}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={approved ? "m5 12 4 4L19 6" : "M7 7l10 10M17 7 7 17"} />
          </svg>
        </div>
        <h1>{approved ? "Pagamento aprovado" : "Pagamento recusado"}</h1>
        <p>
          {approved
            ? "Sua compra foi concluída com sucesso."
            : "Nenhuma cobrança foi realizada. Os ingressos voltaram para a disponibilidade do evento."}
        </p>
        {approved && <strong>{result.ticketsIssued} ingresso(s) emitido(s)</strong>}
        <button type="button" onClick={approved ? onApproved : onRetry}>
          {approved ? "Ver meus ingressos" : "Tentar novamente"}
        </button>
        {!approved && <Link to={`/events/${eventId}`}>Voltar ao evento</Link>}
      </main>
    </div>
  )
}

export function CustomerSection({ user }: { user: { name?: string; email?: string } | null }) {
  return (
    <section className="checkout-section-card">
      <div className="checkout-section-title">
        <span className="checkout-step is-complete">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
        <h2>Recebimento do ingresso</h2>
      </div>
      <div className="checkout-customer">
        <strong>{user?.name ?? "Cliente"}</strong>
        <span>{user?.email}</span>
        <p>O ingresso ficará disponível na sua conta após a confirmação do pagamento.</p>
      </div>
    </section>
  )
}

interface TicketSelectionProps {
  event: EventDetails
  quantity: number
  setQuantity: Dispatch<SetStateAction<number>>
  reservation: Reservation | null
  processing: boolean
  error: string
  onReserve: () => void
}

export function TicketSelection({
  event,
  quantity,
  setQuantity,
  reservation,
  processing,
  error,
  onReserve,
}: TicketSelectionProps) {
  const image = getHighQualityImage(event.posterUrl)
  return (
    <section className="checkout-section-card">
      <div className="checkout-section-title">
        <span className="checkout-step">2</span>
        <h2>Seus ingressos</h2>
      </div>
      <div className="checkout-event-selection">
        <div className="checkout-event-poster">
          {image ? <img src={image} alt={event.title} /> : <div className="checkout-event-poster__empty">E</div>}
        </div>
        <div className="checkout-event-information">
          <h3>{event.title}</h3>
          <div className="checkout-event-meta">
            <div>
              <CalendarIcon />
              <span>
                {formatFullDate(event.eventDate)} • {formatTime(event.eventDate)}
              </span>
            </div>
            <div>
              <LocationIcon />
              <span>
                {event.venue} · {event.city}
              </span>
            </div>
          </div>
          {!reservation ? (
            <div className="checkout-quantity-area">
              <span>Quantidade</span>
              <div className="checkout-quantity-control">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1 || processing}
                >
                  −
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(10, event.availableCapacity, value + 1))}
                  disabled={quantity >= 10 || quantity >= event.availableCapacity || processing}
                >
                  +
                </button>
              </div>
            </div>
          ) : (
            <div className="checkout-reservation-confirmed">
              <span>Reserva criada</span>
              <strong>{reservation.quantity} ingresso(s)</strong>
            </div>
          )}
        </div>
      </div>
      <div className="checkout-ticket-price-row">
        <div>
          <span>Valor unitário</span>
          <strong>{formatPrice(event.price)}</strong>
        </div>
        <div>
          <span>Disponíveis</span>
          <strong>{event.availableCapacity}</strong>
        </div>
      </div>
      {!reservation && (
        <button
          type="button"
          className="checkout-reserve-button"
          onClick={onReserve}
          disabled={processing || event.availableCapacity <= 0}
        >
          {processing ? "Reservando..." : "Continuar para pagamento"}
        </button>
      )}
      {!reservation && error && (
        <div className="checkout-error" role="alert">
          {error}
        </div>
      )}
    </section>
  )
}

interface PaymentSectionProps {
  reservation: Reservation | null
  cardNumber: string
  setCardNumber: (value: string) => void
  processing: boolean
  error: string
  onSubmit: (event: FormEvent) => void
}

export function PaymentSection({
  reservation,
  cardNumber,
  setCardNumber,
  processing,
  error,
  onSubmit,
}: PaymentSectionProps) {
  return (
    <section
      className={
        reservation
          ? "checkout-section-card checkout-payment-card"
          : "checkout-section-card checkout-payment-card is-disabled"
      }
    >
      <div className="checkout-section-title">
        <span className="checkout-step">3</span>
        <h2>Pagamento</h2>
      </div>
      {!reservation && (
        <p className="checkout-payment-locked">Reserve seus ingressos para continuar com o pagamento.</p>
      )}
      {reservation && (
        <>
          <div className="checkout-reservation-note">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>Sua reserva ficará disponível por aproximadamente 10 minutos.</span>
          </div>
          <form className="checkout-payment-form" onSubmit={onSubmit}>
            <label htmlFor="cardNumber">Número do cartão</label>
            <div className="checkout-card-input">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 9h18M7 15h4" />
              </svg>
              <input
                id="cardNumber"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={(event) => setCardNumber(event.target.value)}
                required
              />
            </div>
            <p className="checkout-demo-message">
              Pagamento simulado para demonstração. Nenhum dado de cartão é armazenado.
            </p>
            <details className="checkout-test-cards">
              <summary>Cartões de teste</summary>
              <div>
                <span>Aprovação</span>
                <strong>4111 1111 1111 1111</strong>
              </div>
              <div>
                <span>Recusa</span>
                <strong>4000 0000 0000 0000</strong>
              </div>
            </details>
            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}
            <button type="submit" className="checkout-pay-button" disabled={processing || !cardNumber.trim()}>
              {processing ? "Processando..." : `Pagar ${formatPrice(reservation.totalPrice)}`}
            </button>
          </form>
        </>
      )}
    </section>
  )
}

export function OrderSummary({
  event,
  reservation,
  quantity,
}: {
  event: EventDetails
  reservation: Reservation | null
  quantity: number
}) {
  const image = getHighQualityImage(event.posterUrl)
  const currentQuantity = reservation?.quantity ?? quantity
  const total = reservation ? Number(reservation.totalPrice) : Number(event.price) * quantity
  return (
    <aside className="checkout-summary-column">
      <div className="checkout-event-summary">
        <div className="checkout-event-summary__image">
          {image ? <img src={image} alt={event.title} /> : <div>E</div>}
        </div>
        <div>
          <strong>{event.title}</strong>
          <span>{event.venue}</span>
        </div>
      </div>
      <div className="checkout-summary-card">
        <h2>Resumo do pedido</h2>
        <div className="checkout-summary-date">
          <CalendarIcon />
          <span>
            {formatFullDate(event.eventDate)} • {formatTime(event.eventDate)}
          </span>
        </div>
        <div className="checkout-summary-row">
          <div>
            <strong>
              {currentQuantity} {currentQuantity === 1 ? "ingresso" : "ingressos"}
            </strong>
            <span>{formatPrice(event.price)} cada</span>
          </div>
          <strong>{formatPrice(total)}</strong>
        </div>
        <div className="checkout-summary-row">
          <div>
            <strong>Forma de entrega</strong>
            <span>Disponível em Meus ingressos</span>
          </div>
          <strong>R$ 0,00</strong>
        </div>
        <div className="checkout-summary-total">
          <div>
            <strong>Total</strong>
            <span>
              {currentQuantity} {currentQuantity === 1 ? "item" : "itens"}
            </span>
          </div>
          <strong>{formatPrice(total)}</strong>
        </div>
      </div>
    </aside>
  )
}
