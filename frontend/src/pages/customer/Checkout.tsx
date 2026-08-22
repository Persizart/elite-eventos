import { Link, useNavigate, useParams } from "react-router-dom"

import {
  CheckoutHeader,
  CheckoutResult,
  CustomerSection,
  OrderSummary,
  PaymentSection,
  TicketSelection,
} from "./checkout/CheckoutSections"
import { useCheckout } from "./checkout/useCheckout"
import "./Checkout.css"

export function Checkout() {
  const { id } = useParams()
  const navigate = useNavigate()
  const checkout = useCheckout(id)

  if (checkout.loading)
    return (
      <div className="checkout-page">
        <div className="checkout-loading">Carregando checkout...</div>
      </div>
    )

  if (!checkout.event) {
    return (
      <div className="checkout-page">
        <div className="checkout-state-card">
          <h1>Evento não encontrado</h1>
          <p>{checkout.error || "Não foi possível encontrar este evento."}</p>
          <Link to="/events" className="checkout-primary-link">
            Voltar aos eventos
          </Link>
        </div>
      </div>
    )
  }

  if (checkout.paymentResult) {
    return (
      <CheckoutResult
        result={checkout.paymentResult}
        eventId={checkout.event.id}
        onApproved={() => navigate("/my-tickets")}
        onRetry={checkout.retry}
      />
    )
  }

  return (
    <div className="checkout-page">
      <CheckoutHeader eventId={checkout.event.id} />
      <main className="checkout-layout">
        <div className="checkout-main-column">
          <CustomerSection user={checkout.user} />
          <TicketSelection
            event={checkout.event}
            quantity={checkout.quantity}
            setQuantity={checkout.setQuantity}
            reservation={checkout.reservation}
            processing={checkout.processing}
            error={checkout.error}
            onReserve={() => void checkout.reserve()}
          />
          <PaymentSection
            reservation={checkout.reservation}
            cardNumber={checkout.cardNumber}
            setCardNumber={checkout.setCardNumber}
            processing={checkout.processing}
            error={checkout.error}
            onSubmit={checkout.pay}
          />
        </div>
        <OrderSummary event={checkout.event} reservation={checkout.reservation} quantity={checkout.quantity} />
      </main>
    </div>
  )
}
