import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

import { getStoredUser } from "../../../services/auth.service"
import { getEventById } from "../../../services/events.service"
import type { EventDetails } from "../../../services/events.service"
import { processPayment } from "../../../services/payments.service"
import type { PaymentResult } from "../../../services/payments.service"
import { createReservation } from "../../../services/reservations.service"
import type { Reservation } from "../../../services/reservations.service"

function apiMessage(error: unknown, fallback: string) {
  return axios.isAxiosError(error) ? (error.response?.data?.message ?? fallback) : fallback
}

export function useCheckout(id?: string) {
  const navigate = useNavigate()
  const user = getStoredUser()
  const [event, setEvent] = useState<EventDetails | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [cardNumber, setCardNumber] = useState("")
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!id) {
      navigate("/events")
      return
    }
    const currentUser = getStoredUser()
    if (!currentUser || currentUser.role !== "CUSTOMER") {
      navigate(`/login?returnTo=${encodeURIComponent(`/checkout/${id}`)}`)
      return
    }
    let active = true
    getEventById(id)
      .then((result) => active && setEvent(result))
      .catch(() => active && setError("Não foi possível carregar o evento."))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id, navigate])

  async function reserve() {
    if (!event) return
    setProcessing(true)
    setError("")
    try {
      setReservation(await createReservation(event.id, quantity))
    } catch (caught) {
      setError(apiMessage(caught, "Não foi possível criar a reserva."))
    } finally {
      setProcessing(false)
    }
  }

  async function pay(formEvent: FormEvent) {
    formEvent.preventDefault()
    if (!reservation) return
    setProcessing(true)
    setError("")
    try {
      setPaymentResult(await processPayment(reservation.id, cardNumber))
    } catch (caught) {
      setError(apiMessage(caught, "Não foi possível processar o pagamento."))
    } finally {
      setProcessing(false)
    }
  }

  function retry() {
    setPaymentResult(null)
    setReservation(null)
    setCardNumber("")
  }

  return {
    user,
    event,
    quantity,
    setQuantity,
    reservation,
    cardNumber,
    setCardNumber,
    paymentResult,
    loading,
    processing,
    error,
    reserve,
    pay,
    retry,
  }
}
