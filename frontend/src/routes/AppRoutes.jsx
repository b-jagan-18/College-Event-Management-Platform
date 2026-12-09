import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";

import Dashboard from "../pages/Dashboard";
import Events from "../pages/Events";
import EventDetails from "../pages/EventDetails";
import CreateEvent from "../pages/CreateEvent";
import MyRegistrations from "../pages/MyRegistrations";
import Tickets from "../pages/Tickets";

import AdminUsers from "../pages/AdminUsers";

import ProtectedRoute from "../components/ProtectedRoute";
import Layout from "../components/Layout";


function Placeholder({ title }) {
  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950">

      <div className="text-center">

        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-blue-400">
          EventFlow
        </p>

        <h1 className="text-3xl font-bold text-white">
          {title}
        </h1>

        <p className="mt-3 text-zinc-500">
          This section is coming next.
        </p>

      </div>

    </div>
  );
}


export default function AppRoutes() {

  return (

    <BrowserRouter>

      <Routes>

        {/* ================================================= */}
        {/* PUBLIC ROUTES */}
        {/* ================================================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* ================================================= */}
        {/* AUTHENTICATED APPLICATION */}
        {/* ================================================= */}

        <Route element={<ProtectedRoute />}>

          <Route element={<Layout />}>


            {/* ============================================= */}
            {/* DASHBOARD */}
            {/* ============================================= */}

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />


            {/* ============================================= */}
            {/* EVENTS */}
            {/* ============================================= */}

            <Route
              path="/events"
              element={<Events />}
            />

            <Route
              path="/events/create"
              element={<CreateEvent />}
            />

            <Route
              path="/events/:id"
              element={<EventDetails />}
            />

            <Route
              path="/events/:id/edit"
              element={
                <Placeholder
                  title="Edit Event"
                />
              }
            />


            {/* ============================================= */}
            {/* STUDENT REGISTRATIONS */}
            {/* ============================================= */}

            <Route
              path="/my-registrations"
              element={<MyRegistrations />}
            />


            {/* ============================================= */}
            {/* TICKETS */}
            {/* ============================================= */}

            <Route
              path="/tickets/:ticketId"
              element={<Tickets />}
            />

            <Route
              path="/tickets"
              element={
                <Placeholder
                  title="Tickets"
                />
              }
            />


            {/* ============================================= */}
            {/* ORGANIZER / ADMIN REGISTRATIONS */}
            {/* ============================================= */}

            <Route
              path="/registrations"
              element={
                <Placeholder
                  title="Registrations"
                />
              }
            />


            {/* ============================================= */}
            {/* CHECK-IN */}
            {/* ============================================= */}

            <Route
              path="/checkin"
              element={
                <Placeholder
                  title="Check-In"
                />
              }
            />


            {/* ============================================= */}
            {/* EXPORT */}
            {/* ============================================= */}

            <Route
              path="/export"
              element={
                <Placeholder
                  title="Export Participants"
                />
              }
            />


            {/* ============================================= */}
            {/* ADMIN ROUTES */}
            {/* ============================================= */}

            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["ADMIN"]}
                />
              }
            >

              <Route
                path="/admin"
                element={<Dashboard />}
              />

              <Route
                path="/admin/users"
                element={<AdminUsers />}
              />

              <Route
                path="/admin/statistics"
                element={
                  <Placeholder
                    title="Admin Statistics"
                  />
                }
              />

            </Route>


          </Route>

        </Route>


        {/* ================================================= */}
        {/* FALLBACK */}
        {/* ================================================= */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>

  );
}