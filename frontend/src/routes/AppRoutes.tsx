import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom"

import {
  Login,
} from "../pages/public/Login"

import {
  Register,
} from "../pages/public/Register"

import {
  Events,
} from "../pages/public/Events"

import {
  EventDetails,
} from "../pages/public/EventDetails"

import {
  SharedTicket,
} from "../pages/public/SharedTicket"

import {
  Checkout,
} from "../pages/customer/Checkout"

import {
  MyTickets,
} from "../pages/customer/MyTickets"

import {
  GateValidation,
} from "../pages/gate/GateValidation"

import {
  OrganizerDashboard,
} from "../pages/organizer/Dashboard"

import {
  CreateEvent,
} from "../pages/organizer/CreateEvent"

import {
  EditEvent,
} from "../pages/organizer/EditEvent"

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/events"
        element={
          <Events />
        }
      />

      <Route
        path="/events/:id"
        element={
          <EventDetails />
        }
      />

      <Route
        path="/shared-tickets/:shareToken"
        element={
          <SharedTicket />
        }
      />

      <Route
        path="/login"
        element={
          <Login />
        }
      />

      <Route
        path="/register"
        element={
          <Register />
        }
      />

      <Route
        path="/checkout/:id"
        element={
          <Checkout />
        }
      />

      <Route
        path="/my-tickets"
        element={
          <MyTickets />
        }
      />

      <Route
        path="/gate"
        element={
          <GateValidation />
        }
      />

      <Route
        path="/organizer"
        element={
          <OrganizerDashboard />
        }
      />

      <Route
        path="/organizer/events/new"
        element={
          <CreateEvent />
        }
      />

      <Route
        path="/organizer/events/:id/edit"
        element={
          <EditEvent />
        }
      />

      <Route
        path="/"
        element={
          <Navigate
            to="/events"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/events"
            replace
          />
        }
      />
    </Routes>
  )
}