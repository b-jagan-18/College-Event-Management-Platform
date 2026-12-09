import { useEffect, useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Ticket,
  XCircle,
} from "lucide-react";

import { Link } from "react-router-dom";

import { toast } from "react-hot-toast";

import api from "../api/axios";


export default function MyRegistrations() {

  const [registrations, setRegistrations] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [cancelling, setCancelling] =
    useState(null);


  useEffect(() => {

    loadRegistrations();

  }, []);


  const loadRegistrations = async () => {

    try {

      setLoading(true);

      const response = await api.get(
        "/registrations/me"
      );

      setRegistrations(
        response.data
      );

    } catch (error) {

      console.error(
        "Failed to load registrations:",
        error
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to load registrations."
      );

    } finally {

      setLoading(false);

    }

  };


  const handleCancel = async (
    eventId
  ) => {

    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this registration?"
      );

    if (!confirmed) {
      return;
    }


    try {

      setCancelling(eventId);


      await api.delete(
        `/registrations/${eventId}`
      );


      toast.success(
        "Registration cancelled successfully."
      );


      setRegistrations(
        (current) =>
          current.filter(
            (registration) =>
              registration.event_id !== eventId
          )
      );

    } catch (error) {

      console.error(
        "Cancellation error:",
        error
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to cancel registration."
      );

    } finally {

      setCancelling(null);

    }

  };


  const formatDate = (date) => {

    if (!date) {
      return "Date not specified";
    }

    return new Date(
      `${date}T00:00:00`
    ).toLocaleDateString(
      "en-IN",
      {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );

  };


  const formatTime = (time) => {

    if (!time) {
      return "";
    }

    const [hours, minutes] =
      String(time).split(":");

    const date = new Date();

    date.setHours(
      Number(hours),
      Number(minutes),
      0,
      0
    );

    return date.toLocaleTimeString(
      "en-IN",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    );

  };


  if (loading) {

    return (

      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950">

        <div className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500" />

      </div>

    );

  }


  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-white lg:px-10">

      <div className="mx-auto max-w-6xl">


        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8">

          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
            EventFlow
          </p>

          <h1 className="text-4xl font-bold">
            My Registrations
          </h1>

          <p className="mt-2 text-zinc-400">
            Manage the events you've registered for.
          </p>

        </div>


        {/* ================================================= */}
        {/* EMPTY */}
        {/* ================================================= */}

        {registrations.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-20 text-center">

            <Ticket
              size={46}
              className="mx-auto mb-5 text-zinc-700"
            />

            <h2 className="text-xl font-semibold">
              No registrations yet
            </h2>

            <p className="mt-2 text-zinc-500">
              Explore events and register for one to get started.
            </p>

            <Link
              to="/events"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
            >
              Browse Events
            </Link>

          </div>

        ) : (

          <div className="space-y-5">

            {registrations.map(
              (registration) => (

                <div
                  key={
                    registration.registration_id
                  }
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
                >

                  <div className="flex flex-col justify-between gap-6 lg:flex-row">


                    {/* ===================================== */}
                    {/* EVENT INFO */}
                    {/* ===================================== */}

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-3">

                        <h2 className="text-2xl font-semibold">
                          {registration.title}
                        </h2>

                        {registration.category && (

                          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                            {registration.category}
                          </span>

                        )}

                      </div>


                      <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-6 text-zinc-500">
                        {registration.description}
                      </p>


                      <div className="mt-5 grid gap-3 sm:grid-cols-2">


                        <div className="flex items-center gap-3 text-sm text-zinc-400">

                          <CalendarDays
                            size={17}
                            className="text-blue-400"
                          />

                          {formatDate(
                            registration.date
                          )}

                        </div>


                        <div className="flex items-center gap-3 text-sm text-zinc-400">

                          <Clock
                            size={17}
                            className="text-blue-400"
                          />

                          {formatTime(
                            registration.time
                          )}

                        </div>


                        <div className="flex items-center gap-3 text-sm text-zinc-400">

                          <MapPin
                            size={17}
                            className="text-blue-400"
                          />

                          {registration.venue}

                        </div>


                        <div className="flex items-center gap-3 text-sm text-zinc-400">

                          <Ticket
                            size={17}
                            className="text-blue-400"
                          />

                          {registration.ticket_id ||
                            "Ticket unavailable"}

                        </div>

                      </div>

                    </div>


                    {/* ===================================== */}
                    {/* STATUS / ACTIONS */}
                    {/* ===================================== */}

                    <div className="flex shrink-0 flex-col gap-3 lg:w-56">


                      {/* Status */}

                      <div
                        className={`
                          flex
                          items-center
                          justify-center
                          gap-2
                          rounded-xl
                          border
                          px-4
                          py-3
                          text-sm
                          font-medium
                          ${
                            registration.checked_in
                              ? "border-green-500/20 bg-green-500/10 text-green-400"
                              : "border-blue-500/20 bg-blue-500/10 text-blue-400"
                          }
                        `}
                      >

                        {registration.checked_in ? (

                          <>

                            <CheckCircle2
                              size={17}
                            />

                            Checked In

                          </>

                        ) : (

                          <>

                            <Clock
                              size={17}
                            />

                            Registered

                          </>

                        )}

                      </div>


                      {/* Ticket */}

                      {registration.ticket_id && (

                        <Link
                          to={`/tickets/${registration.ticket_id}`}
                          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-500"
                        >

                          <Ticket size={17} />

                          View Ticket

                        </Link>

                      )}


                      {/* Event */}

                      <Link
                        to={`/events/${registration.event_id}`}
                        className="flex items-center justify-center rounded-xl border border-zinc-800 px-4 py-3 text-sm font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                      >
                        View Event
                      </Link>


                      {/* Cancel */}

                      {!registration.checked_in && (

                        <button
                          onClick={() =>
                            handleCancel(
                              registration.event_id
                            )
                          }
                          disabled={
                            cancelling ===
                            registration.event_id
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                          <XCircle
                            size={17}
                          />

                          {cancelling ===
                          registration.event_id
                            ? "Cancelling..."
                            : "Cancel Registration"}

                        </button>

                      )}

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </div>

    </div>

  );

}