import { useEffect, useState } from "react";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


export default function Dashboard() {

  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);


  /*
   * ========================================================
   * NORMALIZE ROLE
   * ========================================================
   */

  const role = String(
    user?.role || ""
  ).toUpperCase();

  const isStudent = role === "STUDENT";
  const isOrganizer = role === "ORGANIZER";
  const isAdmin = role === "ADMIN";


  /*
   * ========================================================
   * LOAD DASHBOARD
   * ========================================================
   */

  useEffect(() => {

    if (!user) {
      return;
    }

    loadDashboard();

  }, [user]);


  const loadDashboard = async () => {

    try {

      setLoading(true);


      /*
       * ====================================================
       * STUDENT
       * ====================================================
       */

      if (isStudent) {

        const response = await api.get(
          "/events/"
        );

        setEvents(
          response.data?.events || []
        );

        return;
      }


      /*
       * ====================================================
       * ORGANIZER
       * ====================================================
       */

      if (isOrganizer) {

        const overviewResponse =
          await api.get(
            "/dashboard/overview"
          );

        setAnalytics(
          overviewResponse.data
        );


        const eventsResponse =
          await api.get(
            "/dashboard/my-events"
          );

        setEvents(
          eventsResponse.data || []
        );

        return;
      }


      /*
       * ====================================================
       * ADMIN
       * ====================================================
       */

      if (isAdmin) {

        const [
          statisticsResponse,
          usersResponse,
          eventsResponse,
        ] = await Promise.all([
          api.get("/admin/statistics"),
          api.get("/admin/users"),
          api.get("/events/"),
        ]);


        setAdminStats(
          statisticsResponse.data
        );


        setUsers(
          usersResponse.data || []
        );


        setEvents(
          eventsResponse.data?.events || []
        );

        return;
      }


      /*
       * ====================================================
       * UNKNOWN ROLE
       * ====================================================
       */

      console.error(
        "Unknown user role:",
        user?.role
      );

      toast.error(
        "Unable to determine your account role."
      );

    } catch (error) {

      console.error(
        "Dashboard error:",
        error
      );

      console.error(
        "Response:",
        error.response?.data
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to load dashboard."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
   * ========================================================
   * LOADING
   * ========================================================
   */

  if (loading) {

    return (

      <div className="flex min-h-screen items-center justify-center bg-zinc-950">

        <div className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500" />

      </div>

    );

  }


  /*
   * ========================================================
   * ADMIN DASHBOARD
   * ========================================================
   */

  if (isAdmin) {

    return (

      <AdminDashboard
        user={user}
        stats={adminStats}
        users={users}
        events={events}
      />

    );

  }


  /*
   * ========================================================
   * STUDENT DASHBOARD
   * ========================================================
   */

  if (isStudent) {

    return (

      <StudentDashboard
        user={user}
        events={events}
      />

    );

  }


  /*
   * ========================================================
   * ORGANIZER DASHBOARD
   * ========================================================
   */

  return (

    <OrganizerDashboard
      user={user}
      analytics={analytics}
      events={events}
    />

  );

}


/* ========================================================= */
/* ADMIN DASHBOARD                                           */
/* ========================================================= */

function AdminDashboard({
  user,
  stats,
  users,
  events,
}) {

  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-white lg:px-10">

      <div className="mx-auto max-w-7xl">


        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>

            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
              EventFlow · Administration
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-zinc-400">
              Welcome, {user?.name || "Administrator"}.
              Here's an overview of the platform.
            </p>

          </div>


          <div className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3">

            <ShieldCheck
              size={20}
              className="text-blue-400"
            />

            <span className="text-sm font-medium text-blue-300">
              Administrator
            </span>

          </div>

        </div>


        {/* ================================================= */}
        {/* STATISTICS */}
        {/* ================================================= */}

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <DashboardCard
            icon={<Users size={22} />}
            title="Total Users"
            value={stats?.total_users ?? 0}
            description="Registered platform users"
          />

          <DashboardCard
            icon={<UserCheck size={22} />}
            title="Students"
            value={stats?.students ?? 0}
            description="Student accounts"
          />

          <DashboardCard
            icon={<ShieldCheck size={22} />}
            title="Organizers"
            value={stats?.organizers ?? 0}
            description="Event organizer accounts"
          />

          <DashboardCard
            icon={<CalendarDays size={22} />}
            title="Administrators"
            value={stats?.admins ?? 0}
            description="Administrator accounts"
          />

        </div>


        {/* ================================================= */}
        {/* QUICK ACTIONS */}
        {/* ================================================= */}

        <SectionHeader
          title="Administration"
        />


        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <QuickAction
            icon={<Users size={21} />}
            title="Manage Users"
            description="View users and change their roles."
            link="/admin/users"
          />

          <QuickAction
            icon={<CalendarDays size={21} />}
            title="Manage Events"
            description="View and manage campus events."
            link="/events"
          />

          <QuickAction
            icon={<TrendingUp size={21} />}
            title="Statistics"
            description="View platform statistics."
            link="/admin/statistics"
          />

          <QuickAction
            icon={<Ticket size={21} />}
            title="Tickets"
            description="Manage event ticket operations."
            link="/tickets"
          />

        </div>


        {/* ================================================= */}
        {/* PLATFORM EVENTS */}
        {/* ================================================= */}

        <SectionHeader
          title="Platform Events"
          action="View all"
          link="/events"
        />


        {events.length === 0 ? (

          <EmptyState
            title="No events available"
            description="There are currently no active events on the platform."
          />

        ) : (

          <div className="mb-10 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="border-b border-zinc-800 bg-zinc-900">

                  <tr>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Event
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Category
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Venue
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Date
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {events.slice(0, 8).map((event) => (

                    <tr
                      key={event.id}
                      className="border-b border-zinc-800 last:border-0 hover:bg-zinc-800/40"
                    >

                      <td className="px-6 py-5">

                        <Link
                          to={`/events/${event.id}`}
                          className="font-medium text-white hover:text-blue-400"
                        >
                          {event.title}
                        </Link>

                      </td>

                      <td className="px-6 py-5">

                        {event.category ? (

                          <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs text-blue-400">
                            {event.category}
                          </span>

                        ) : (

                          <span className="text-zinc-600">
                            —
                          </span>

                        )}

                      </td>

                      <td className="px-6 py-5 text-zinc-300">
                        {event.venue || "—"}
                      </td>

                      <td className="px-6 py-5 text-zinc-300">
                        {event.date || "—"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}


        {/* ================================================= */}
        {/* RECENT USERS */}
        {/* ================================================= */}

        <SectionHeader
          title="Users"
          action="Manage users"
          link="/admin/users"
        />


        {users.length === 0 ? (

          <EmptyState
            title="No users found"
            description="There are currently no users registered."
          />

        ) : (

          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="border-b border-zinc-800 bg-zinc-900">

                  <tr>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Name
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Email
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Role
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {users.slice(0, 8).map((account) => (

                    <tr
                      key={account.id}
                      className="border-b border-zinc-800 last:border-0 hover:bg-zinc-800/40"
                    >

                      <td className="px-6 py-5 font-medium text-white">
                        {account.name}
                      </td>

                      <td className="px-6 py-5 text-zinc-400">
                        {account.email}
                      </td>

                      <td className="px-6 py-5">

                        <RoleBadge
                          role={account.role}
                        />

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}


/* ========================================================= */
/* ORGANIZER DASHBOARD                                       */
/* ========================================================= */

function OrganizerDashboard({
  user,
  analytics,
  events,
}) {

  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-white lg:px-10">

      <div className="mx-auto max-w-7xl">


        {/* Header */}

        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>

            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
              EventFlow
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              Welcome, {user?.name?.split(" ")[0] || "Organizer"}
            </h1>

            <p className="mt-2 text-zinc-400">
              Here's what's happening with your events.
            </p>

          </div>


          <Link
            to="/events/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
          >

            Create Event

            <ArrowRight size={18} />

          </Link>

        </div>


        {/* Statistics */}

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <DashboardCard
            icon={<CalendarDays size={22} />}
            title="Total Events"
            value={analytics?.total_events ?? 0}
            description="Events you've created"
          />

          <DashboardCard
            icon={<Clock size={22} />}
            title="Upcoming"
            value={analytics?.upcoming_events ?? 0}
            description="Events yet to happen"
          />

          <DashboardCard
            icon={<Users size={22} />}
            title="Registrations"
            value={analytics?.total_registrations ?? 0}
            description="Total participants"
          />

          <DashboardCard
            icon={<TrendingUp size={22} />}
            title="Fill Rate"
            value={`${analytics?.average_fill_rate ?? 0}%`}
            description="Average event occupancy"
          />

        </div>


        {/* Events */}

        <SectionHeader
          title="Your Events"
          action="Manage events"
          link="/events"
        />


        {events.length === 0 ? (

          <EmptyState
            title="No events created yet"
            description="Create your first event to start managing registrations."
          />

        ) : (

          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="border-b border-zinc-800 bg-zinc-900">

                  <tr>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Event
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Participants
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Capacity
                    </th>

                    <th className="px-6 py-4 text-sm font-medium text-zinc-400">
                      Occupancy
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {events.map((event) => (

                    <tr
                      key={event.id}
                      className="border-b border-zinc-800 last:border-0 hover:bg-zinc-800/40"
                    >

                      <td className="px-6 py-5 font-medium text-white">
                        {event.title}
                      </td>

                      <td className="px-6 py-5 text-zinc-300">
                        {event.participants}
                      </td>

                      <td className="px-6 py-5 text-zinc-300">
                        {event.capacity}
                      </td>

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          <div className="h-2 w-24 overflow-hidden rounded-full bg-zinc-800">

                            <div
                              className="h-full rounded-full bg-blue-500"
                              style={{
                                width: `${Math.min(
                                  event.occupancy || 0,
                                  100
                                )}%`,
                              }}
                            />

                          </div>

                          <span className="text-sm text-zinc-400">
                            {event.occupancy || 0}%
                          </span>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}


/* ========================================================= */
/* STUDENT DASHBOARD                                         */
/* ========================================================= */

function StudentDashboard({
  user,
  events,
}) {

  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-white lg:px-10">

      <div className="mx-auto max-w-7xl">


        {/* Header */}

        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">

          <div>

            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
              EventFlow
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              Welcome, {user?.name?.split(" ")[0] || "there"}
            </h1>

            <p className="mt-2 text-zinc-400">
              Discover what's happening around campus.
            </p>

          </div>


          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
          >

            Browse Events

            <ArrowRight size={18} />

          </Link>

        </div>


        {/* Cards */}

        <div className="mb-10 grid gap-5 md:grid-cols-3">

          <DashboardCard
            icon={<CalendarDays size={22} />}
            title="Upcoming Events"
            value={events.length}
            description="Events currently available"
          />

          <DashboardCard
            icon={<Ticket size={22} />}
            title="My Registrations"
            value="View"
            description="Manage your event tickets"
            link="/my-registrations"
          />

          <DashboardCard
            icon={<Users size={22} />}
            title="Your Role"
            value="Student"
            description="Campus participant"
          />

        </div>


        {/* Upcoming Events */}

        <SectionHeader
          title="Upcoming Events"
          action="View all"
          link="/events"
        />


        {events.length === 0 ? (

          <EmptyState
            title="No events available"
            description="There are currently no active events."
          />

        ) : (

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {events
              .slice(0, 6)
              .map((event) => (

                <EventCard
                  key={event.id}
                  event={event}
                />

              ))}

          </div>

        )}

      </div>

    </div>

  );

}


/* ========================================================= */
/* DASHBOARD CARD                                            */
/* ========================================================= */

function DashboardCard({
  icon,
  title,
  value,
  description,
  link,
}) {

  const content = (

    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 transition hover:border-zinc-700">

      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
        {icon}
      </div>

      <p className="text-sm text-zinc-400">
        {title}
      </p>

      <p className="mt-1 text-3xl font-bold text-white">
        {value}
      </p>

      <p className="mt-2 text-sm text-zinc-500">
        {description}
      </p>

    </div>

  );


  if (link) {

    return (
      <Link to={link}>
        {content}
      </Link>
    );

  }


  return content;

}


/* ========================================================= */
/* QUICK ACTION                                              */
/* ========================================================= */

function QuickAction({
  icon,
  title,
  description,
  link,
}) {

  return (

    <Link
      to={link}
      className="group rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-blue-500/40 hover:bg-zinc-900"
    >

      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
        {icon}
      </div>

      <div className="flex items-start justify-between gap-3">

        <div>

          <h3 className="font-semibold text-white">
            {title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-zinc-500">
            {description}
          </p>

        </div>

        <ArrowRight
          size={18}
          className="mt-1 text-zinc-600 transition group-hover:translate-x-1 group-hover:text-blue-400"
        />

      </div>

    </Link>

  );

}


/* ========================================================= */
/* SECTION HEADER                                            */
/* ========================================================= */

function SectionHeader({
  title,
  action,
  link,
}) {

  return (

    <div className="mb-5 flex items-center justify-between">

      <h2 className="text-xl font-semibold text-white">
        {title}
      </h2>

      {link && (

        <Link
          to={link}
          className="flex items-center gap-1 text-sm font-medium text-blue-400 hover:text-blue-300"
        >

          {action}

          <ArrowRight size={15} />

        </Link>

      )}

    </div>

  );

}


/* ========================================================= */
/* EVENT CARD                                                */
/* ========================================================= */

function EventCard({
  event,
}) {

  return (

    <Link
      to={`/events/${event.id}`}
      className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 transition hover:-translate-y-1 hover:border-zinc-700"
    >

      <div className="flex h-40 items-center justify-center bg-gradient-to-br from-blue-950 via-zinc-900 to-zinc-950">

        <CalendarDays
          size={42}
          className="text-blue-400 transition group-hover:scale-110"
        />

      </div>


      <div className="p-5">

        <div className="mb-3 flex items-start justify-between gap-3">

          <h3 className="font-semibold text-white">
            {event.title}
          </h3>

          {event.category && (

            <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs text-blue-400">
              {event.category}
            </span>

          )}

        </div>


        <div className="space-y-2 text-sm text-zinc-400">

          <div className="flex items-center gap-2">

            <Clock size={15} />

            {event.date || "Date not specified"}

          </div>

        </div>

      </div>

    </Link>

  );

}


/* ========================================================= */
/* ROLE BADGE                                                */
/* ========================================================= */

function RoleBadge({
  role,
}) {

  const normalizedRole =
    String(role || "").toUpperCase();


  let className =
    "bg-zinc-500/10 text-zinc-400";


  if (normalizedRole === "ADMIN") {

    className =
      "bg-red-500/10 text-red-400";

  } else if (normalizedRole === "ORGANIZER") {

    className =
      "bg-blue-500/10 text-blue-400";

  } else if (normalizedRole === "STUDENT") {

    className =
      "bg-green-500/10 text-green-400";

  }


  return (

    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {normalizedRole}
    </span>

  );

}


/* ========================================================= */
/* EMPTY STATE                                                */
/* ========================================================= */

function EmptyState({
  title,
  description,
}) {

  return (

    <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-16 text-center">

      <CalendarDays
        size={36}
        className="mx-auto mb-4 text-zinc-600"
      />

      <h3 className="text-lg font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 text-sm text-zinc-500">
        {description}
      </p>

    </div>

  );

}