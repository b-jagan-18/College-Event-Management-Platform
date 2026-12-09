import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import { toast } from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


export default function EventDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();


  const [event, setEvent] = useState(null);

  const [loading, setLoading] = useState(true);

  const [registering, setRegistering] = useState(false);

  const [registered, setRegistered] = useState(false);


  const role = String(
    user?.role || ""
  ).toUpperCase();


  const isStudent = role === "STUDENT";
  const isOrganizer = role === "ORGANIZER";
  const isAdmin = role === "ADMIN";


  /*
   * ========================================================
   * LOAD EVENT
   * ========================================================
   */

  useEffect(() => {

    loadEvent();

  }, [id]);


  const loadEvent = async () => {

    try {

      setLoading(true);

      const response = await api.get(
        `/events/${id}`
      );

      setEvent(response.data);

    } catch (error) {

      console.error(
        "Failed to load event:",
        error
      );

      if (
        error.response?.status === 404
      ) {

        toast.error(
          "Event not found."
        );

        navigate("/events");

        return;

      }

      toast.error(
        error.response?.data?.detail ||
        "Unable to load event."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
   * ========================================================
   * REGISTER
   * ========================================================
   */

  const handleRegister = async () => {

    if (!user) {

      navigate("/login");

      return;

    }


    try {

      setRegistering(true);


      await api.post(
        `/registrations/${id}`
      );


      setRegistered(true);


      toast.success(
        "Registration successful! Your ticket has been generated."
      );

    } catch (error) {

      console.error(
        "Registration error:",
        error
      );


      if (
        error.response?.status === 409
      ) {

        setRegistered(true);

      }


      toast.error(
        error.response?.data?.detail ||
        "Unable to register for this event."
      );

    } finally {

      setRegistering(false);

    }

  };


  /*
   * ========================================================
   * CANCEL REGISTRATION
   * ========================================================
   */

  const handleCancelRegistration = async () => {

    try {

      setRegistering(true);


      await api.delete(
        `/registrations/${id}`
      );


      setRegistered(false);


      toast.success(
        "Registration cancelled successfully."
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

      setRegistering(false);

    }

  };


  /*
   * ========================================================
   * DATE
   * ========================================================
   */

  const formatDate = (date) => {

    if (!date) {
      return "Date not specified";
    }

    try {

      return new Date(
        `${date}T00:00:00`
      ).toLocaleDateString(
        "en-IN",
        {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      );

    } catch {

      return date;

    }

  };


  /*
   * ========================================================
   * TIME
   * ========================================================
   */

  const formatTime = (time) => {

    if (!time) {
      return "Time not specified";
    }

    try {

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

    } catch {

      return time;

    }

  };


  /*
   * ========================================================
   * LOADING
   * ========================================================
   */

  if (loading) {

    return (

      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950">

        <div className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500" />

      </div>

    );

  }


  if (!event) {

    return null;

  }


  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-white lg:px-10">

      <div className="mx-auto max-w-6xl">


        {/* ================================================= */}
        {/* BACK */}
        {/* ================================================= */}

        <Link
          to="/events"
          className="mb-7 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >

          <ArrowLeft size={17} />

          Back to events

        </Link>


        {/* ================================================= */}
        {/* EVENT */}
        {/* ================================================= */}

        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50">


          {/* ================================================= */}
          {/* POSTER */}
          {/* ================================================= */}

          <div className="relative h-64 overflow-hidden bg-gradient-to-br from-blue-950 via-zinc-900 to-zinc-950 sm:h-80 lg:h-[420px]">

            {event.poster_url ? (

              <img
                src={
                  event.poster_url.startsWith(
                    "http"
                  )
                    ? event.poster_url
                    : `${api.defaults.baseURL}/${event.poster_url.replace(
                        /^\/+/,
                        ""
                      )}`
                }
                alt={event.title}
                className="h-full w-full object-cover"
              />

            ) : (

              <div className="flex h-full items-center justify-center">

                <CalendarDays
                  size={80}
                  className="text-blue-400/40"
                />

              </div>

            )}


            {/* Category */}

            {event.category && (

              <div className="absolute left-6 top-6">

                <span className="rounded-full border border-white/10 bg-black/60 px-4 py-2 text-sm font-medium text-white backdrop-blur">
                  {event.category}
                </span>

              </div>

            )}

          </div>


          {/* ================================================= */}
          {/* CONTENT */}
          {/* ================================================= */}

          <div className="p-6 sm:p-8 lg:p-10">

            <div className="grid gap-10 lg:grid-cols-[1fr_320px]">


              {/* ================================================= */}
              {/* LEFT */}
              {/* ================================================= */}

              <div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {event.title}
                </h1>


                {/* Event metadata */}

                <div className="mt-7 grid gap-4 sm:grid-cols-2">


                  <InfoItem
                    icon={<CalendarDays size={19} />}
                    label="Date"
                    value={formatDate(
                      event.date
                    )}
                  />


                  <InfoItem
                    icon={<Clock size={19} />}
                    label="Time"
                    value={formatTime(
                      event.time
                    )}
                  />


                  <InfoItem
                    icon={<MapPin size={19} />}
                    label="Venue"
                    value={
                      event.venue ||
                      "Not specified"
                    }
                  />


                  <InfoItem
                    icon={<Users size={19} />}
                    label="Capacity"
                    value={
                      event.capacity ??
                      "Not specified"
                    }
                  />

                </div>


                {/* Description */}

                <div className="mt-10">

                  <h2 className="text-xl font-semibold">
                    About this event
                  </h2>

                  <p className="mt-4 whitespace-pre-line text-base leading-8 text-zinc-400">
                    {event.description ||
                      "No description has been provided for this event."}
                  </p>

                </div>


                {/* Deadline */}

                {event.registration_deadline && (

                  <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">

                    <div className="flex items-start gap-3">

                      <Clock
                        size={20}
                        className="mt-0.5 shrink-0 text-blue-400"
                      />

                      <div>

                        <p className="font-medium text-white">
                          Registration deadline
                        </p>

                        <p className="mt-1 text-sm text-zinc-500">
                          {formatDate(
                            event.registration_deadline
                          )}
                        </p>

                      </div>

                    </div>

                  </div>

                )}

              </div>


              {/* ================================================= */}
              {/* RIGHT ACTION CARD */}
              {/* ================================================= */}

              <div>

                <div className="sticky top-24 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">


                  <div className="mb-6">

                    <p className="text-sm text-zinc-500">
                      Event registration
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {event.capacity
                        ? `${event.capacity} seats`
                        : "Open registration"}
                    </p>

                  </div>


                  {/* Student registration */}

                  {isStudent && !registered && (

                    <button
                      onClick={handleRegister}
                      disabled={registering}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                      <Ticket size={19} />

                      {registering
                        ? "Registering..."
                        : "Register Now"}

                    </button>

                  )}


                  {/* Registered */}

                  {isStudent && registered && (

                    <div>

                      <div className="mb-4 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4">

                        <CheckCircle2
                          size={22}
                          className="shrink-0 text-green-400"
                        />

                        <div>

                          <p className="font-medium text-green-400">
                            You're registered
                          </p>

                          <p className="mt-1 text-xs text-zinc-500">
                            Your ticket has been generated.
                          </p>

                        </div>

                      </div>


                      <Link
                        to="/my-registrations"
                        className="mb-3 flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 font-semibold transition hover:bg-blue-500"
                      >
                        View My Registration
                      </Link>


                      <button
                        onClick={
                          handleCancelRegistration
                        }
                        disabled={registering}
                        className="w-full rounded-xl border border-red-500/20 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >

                        {registering
                          ? "Cancelling..."
                          : "Cancel Registration"}

                      </button>

                    </div>

                  )}


                  {/* Organizer / Admin */}

                  {(isOrganizer || isAdmin) && (

                    <div className="space-y-3">

                      <Link
                        to={`/events/${event.id}/edit`}
                        className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 font-semibold transition hover:bg-blue-500"
                      >
                        Edit Event
                      </Link>


                      <Link
                        to={`/registrations?event_id=${event.id}`}
                        className="flex w-full items-center justify-center rounded-xl border border-zinc-700 px-5 py-3.5 font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
                      >
                        View Participants
                      </Link>

                    </div>

                  )}


                  {/* Unknown / no role */}

                  {!isStudent &&
                    !isOrganizer &&
                    !isAdmin && (

                      <Link
                        to="/login"
                        className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 font-semibold transition hover:bg-blue-500"
                      >
                        Sign in to register
                      </Link>

                    )}

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}


/* ========================================================= */
/* INFO ITEM                                                 */
/* ========================================================= */

function InfoItem({
  icon,
  label,
  value,
}) {

  return (

    <div className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">

      <div className="mt-0.5 text-blue-400">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
          {label}
        </p>

        <p className="mt-1 text-sm leading-6 text-zinc-300">
          {value}
        </p>

      </div>

    </div>

  );

}