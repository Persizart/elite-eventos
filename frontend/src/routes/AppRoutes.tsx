import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"

const Login = lazy(() => import("../pages/public/Login").then((m) => ({ default: m.Login })))
const Register = lazy(() => import("../pages/public/Register").then((m) => ({ default: m.Register })))
const Events = lazy(() => import("../pages/public/Events").then((m) => ({ default: m.Events })))
const EventDetails = lazy(() => import("../pages/public/EventDetails").then((m) => ({ default: m.EventDetails })))
const SharedTicket = lazy(() => import("../pages/public/SharedTicket").then((m) => ({ default: m.SharedTicket })))
const Checkout = lazy(() => import("../pages/customer/Checkout").then((m) => ({ default: m.Checkout })))
const MyTickets = lazy(() => import("../pages/customer/MyTickets").then((m) => ({ default: m.MyTickets })))
const GateValidation = lazy(() => import("../pages/gate/GateValidation").then((m) => ({ default: m.GateValidation })))
const OrganizerDashboard = lazy(() =>
  import("../pages/organizer/Dashboard").then((m) => ({ default: m.OrganizerDashboard })),
)
const CreateEvent = lazy(() => import("../pages/organizer/CreateEvent").then((m) => ({ default: m.CreateEvent })))
const EditEvent = lazy(() => import("../pages/organizer/EditEvent").then((m) => ({ default: m.EditEvent })))

function RouteFallback() {
  return (
    <main className="route-loading" role="status" aria-live="polite">
      Carregando página…
    </main>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/shared-tickets/:shareToken" element={<SharedTicket />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/gate" element={<GateValidation />} />
        <Route path="/organizer" element={<OrganizerDashboard />} />
        <Route path="/organizer/events/new" element={<CreateEvent />} />
        <Route path="/organizer/events/:id/edit" element={<EditEvent />} />
        <Route path="/" element={<Navigate to="/events" replace />} />
        <Route path="*" element={<Navigate to="/events" replace />} />
      </Routes>
    </Suspense>
  )
}
