import { useEffect, useState } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


export default function Events() {

  const { user } = useAuth();

  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [venue, setVenue] = useState("");
  const [eventDate, setEventDate] = useState("");

  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("asc");

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [showFilters, setShowFilters] = useState(false);

  const pageSize = 9;


  const role = String(
    user?.role || ""
  ).toUpperCase();

  const isAdmin = role === "ADMIN";
  const isOrganizer = role === "ORGANIZER";


  /*
   * ========================================================
   * LOAD EVENTS
   * ========================================================
   */

  useEffect(() => {

    loadEvents();

  }, [
    page,
    category,
    venue,
    eventDate,
    sortBy,
    order,
  ]);


  const loadEvents = async () => {

    try {

      setLoading(true);

      const params = {
        page,
        size: pageSize,
        sort_by: sortBy,
        order,
      };


      if (search.trim()) {
        params.title = search.trim();
      }

      if (category) {
        params.category = category;
      }

      if (venue.trim()) {
        params.venue = venue.trim();
      }

      if (eventDate) {
        params.event_date = eventDate;
      }


      const response = await api.get(
        "/events/",
        {
          params,
        }
      );


      setEvents(
        response.data?.events || []
      );

      setTotal(
        response.data?.total || 0
      );

      setTotalPages(
        response.data?.total_pages || 1
      );

    } catch (error) {

      console.error(
        "Failed to load events:",
        error
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to load events."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
   * ========================================================
   * SEARCH
   * ========================================================
   */

  const handleSearch = (event) => {

    event.preventDefault();

    setPage(1);

    loadEvents();

  };


  /*
   * ========================================================
   * CLEAR FILTERS
   * ========================================================
   */

  const clearFilters = () => {

    setSearch("");
    setCategory("");
    setVenue("");
    setEventDate("");

    setSortBy("date");
    setOrder("asc");

    setPage(1);

  };


  /*
   * ========================================================
   * FORMAT DATE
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
          day: "numeric",
          month: "short",
          year: "numeric",
        }
      );

    } catch {

      return date;

    }

  };


  /*
   * ========================================================
   * FORMAT TIME
   * ========================================================
   */

  const formatTime = (time) => {

    if (!time) {
      return "";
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


  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-white lg:px-10">

      <div className="mx-auto max-w-7xl">


        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>

            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
              EventFlow
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              Events
            </h1>

            <p className="mt-2 text-zinc-400">
              Discover and manage campus events.
            </p>

          </div>


          {(isOrganizer || isAdmin) && (

            <Link
              to="/events/create"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
            >
              Create Event
            </Link>

          )}

        </div>


        {/* ================================================= */}
        {/* SEARCH */}
        {/* ================================================= */}

        <form
          onSubmit={handleSearch}
          className="mb-5"
        >

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative flex-1">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search events..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
              />

            </div>


            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
            >
              Search
            </button>


            <button
              type="button"
              onClick={() =>
                setShowFilters(
                  !showFilters
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
            >

              <SlidersHorizontal
                size={18}
              />

              Filters

            </button>

          </div>

        </form>


        {/* ================================================= */}
        {/* FILTERS */}
        {/* ================================================= */}

        {showFilters && (

          <div className="mb-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">


              {/* Category */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-400">
                  Category
                </label>

                <input
                  value={category}
                  onChange={(event) => {
                    setCategory(
                      event.target.value
                    );
                    setPage(1);
                  }}
                  placeholder="e.g. Technical"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                />

              </div>


              {/* Venue */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-400">
                  Venue
                </label>

                <input
                  value={venue}
                  onChange={(event) => {
                    setVenue(
                      event.target.value
                    );
                    setPage(1);
                  }}
                  placeholder="Search venue"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                />

              </div>


              {/* Date */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-400">
                  Date
                </label>

                <input
                  type="date"
                  value={eventDate}
                  onChange={(event) => {
                    setEventDate(
                      event.target.value
                    );
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                />

              </div>


              {/* Sort */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-400">
                  Sort
                </label>

                <div className="flex gap-2">

                  <select
                    value={sortBy}
                    onChange={(event) => {
                      setSortBy(
                        event.target.value
                      );
                      setPage(1);
                    }}
                    className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  >

                    <option value="date">
                      Date
                    </option>

                    <option value="title">
                      Title
                    </option>

                    <option value="capacity">
                      Capacity
                    </option>

                    <option value="registration_deadline">
                      Deadline
                    </option>

                  </select>


                  <select
                    value={order}
                    onChange={(event) => {
                      setOrder(
                        event.target.value
                      );
                      setPage(1);
                    }}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                  >

                    <option value="asc">
                      ↑
                    </option>

                    <option value="desc">
                      ↓
                    </option>

                  </select>

                </div>

              </div>

            </div>


            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Clear all filters
            </button>

          </div>

        )}


        {/* ================================================= */}
        {/* RESULTS */}
        {/* ================================================= */}

        <div className="mb-5 flex items-center justify-between">

          <p className="text-sm text-zinc-500">

            {loading
              ? "Loading events..."
              : `${total} event${total === 1 ? "" : "s"} found`}

          </p>


          <p className="text-sm text-zinc-600">

            Page {page} of {totalPages}

          </p>

        </div>


        {/* ================================================= */}
        {/* LOADING */}
        {/* ================================================= */}

        {loading ? (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {Array.from({
              length: 6,
            }).map((_, index) => (

              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900"
              />

            ))}

          </div>

        ) : events.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-20 text-center">

            <CalendarDays
              size={42}
              className="mx-auto mb-5 text-zinc-700"
            />

            <h2 className="text-xl font-semibold">
              No events found
            </h2>

            <p className="mt-2 text-zinc-500">
              Try changing your search or filters.
            </p>

          </div>

        ) : (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {events.map((event) => (

              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 transition hover:-translate-y-1 hover:border-zinc-700"
              >


                {/* Poster */}

                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-950 via-zinc-900 to-zinc-950">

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
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                  ) : (

                    <div className="flex h-full items-center justify-center">

                      <CalendarDays
                        size={48}
                        className="text-blue-400/60 transition duration-300 group-hover:scale-110"
                      />

                    </div>

                  )}


                  {/* Category */}

                  {event.category && (

                    <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      {event.category}
                    </span>

                  )}

                </div>


                {/* Content */}

                <div className="p-5">

                  <h2 className="line-clamp-1 text-lg font-semibold text-white">
                    {event.title}
                  </h2>


                  {event.description && (

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-500">
                      {event.description}
                    </p>

                  )}


                  <div className="mt-5 space-y-3 text-sm text-zinc-400">


                    {/* Date */}

                    <div className="flex items-center gap-3">

                      <CalendarDays
                        size={16}
                        className="shrink-0 text-blue-400"
                      />

                      <span>
                        {formatDate(
                          event.date
                        )}

                        {event.time &&
                          ` · ${formatTime(
                            event.time
                          )}`}
                      </span>

                    </div>


                    {/* Venue */}

                    <div className="flex items-center gap-3">

                      <MapPin
                        size={16}
                        className="shrink-0 text-blue-400"
                      />

                      <span className="line-clamp-1">
                        {event.venue ||
                          "Venue not specified"}
                      </span>

                    </div>


                    {/* Capacity */}

                    <div className="flex items-center gap-3">

                      <Users
                        size={16}
                        className="shrink-0 text-blue-400"
                      />

                      <span>
                        Capacity:{" "}
                        {event.capacity ??
                          "—"}
                      </span>

                    </div>

                  </div>


                  {/* Footer */}

                  <div className="mt-5 border-t border-zinc-800 pt-4">

                    <span className="text-sm font-medium text-blue-400 group-hover:text-blue-300">
                      View event →
                    </span>

                  </div>

                </div>

              </Link>

            ))}

          </div>

        )}


        {/* ================================================= */}
        {/* PAGINATION */}
        {/* ================================================= */}

        {!loading &&
          totalPages > 1 && (

            <div className="mt-10 flex items-center justify-center gap-3">

              <button
                disabled={page <= 1}
                onClick={() =>
                  setPage(
                    (current) =>
                      current - 1
                  )
                }
                className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
              >

                <ChevronLeft
                  size={17}
                />

                Previous

              </button>


              <div className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-400">

                {page} / {totalPages}

              </div>


              <button
                disabled={page >= totalPages}
                onClick={() =>
                  setPage(
                    (current) =>
                      current + 1
                  )
                }
                className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
              >

                Next

                <ChevronRight
                  size={17}
                />

              </button>

            </div>

          )}

      </div>

    </div>

  );

}