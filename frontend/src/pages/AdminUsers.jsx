import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Users,
  GraduationCap,
  UserCog,
  Search,
  RefreshCw,
  ChevronDown,
  ShieldAlert,
} from "lucide-react";
import { toast } from "react-hot-toast";

import api from "../api/axios";


export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const [statistics, setStatistics] = useState({
    total_users: 0,
    students: 0,
    organizers: 0,
    admins: 0,
  });

  const [currentUser, setCurrentUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");


  /* ===================================================== */
  /* LOAD ADMIN DATA */
  /* ===================================================== */

  useEffect(() => {
    loadAdminData();
  }, []);


  const loadAdminData = async () => {
    try {
      setLoading(true);

      const [
        profileResponse,
        usersResponse,
        statisticsResponse,
      ] = await Promise.all([
        api.get("/auth/profile"),
        api.get("/admin/users"),
        api.get("/admin/statistics"),
      ]);

      setCurrentUser(profileResponse.data);

      setUsers(usersResponse.data || []);

      setStatistics(
        statisticsResponse.data || {
          total_users: 0,
          students: 0,
          organizers: 0,
          admins: 0,
        }
      );

    } catch (error) {
      console.error(
        "Admin data loading error:",
        error
      );

      const errorStatus =
        error.response?.status;

      if (errorStatus === 403) {
        toast.error(
          "You do not have administrator access."
        );
      } else if (errorStatus === 401) {
        toast.error(
          "Your session has expired. Please log in again."
        );
      } else {
        toast.error(
          error.response?.data?.detail ||
          "Unable to load admin data."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  /* ===================================================== */
  /* UPDATE USER ROLE */
  /* ===================================================== */

  const updateRole = async (
    userId,
    newRole
  ) => {

    try {
      setUpdatingUser(userId);

      const response = await api.patch(
        `/admin/users/${userId}/role`,
        {
          role: newRole,
        }
      );

      const updatedUser =
        response.data;

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId
            ? updatedUser
            : user
        )
      );

      await loadStatisticsOnly();

      toast.success(
        `Role updated to ${formatRole(newRole)}.`
      );

    } catch (error) {
      console.error(
        "Role update error:",
        error
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to update user role."
      );

    } finally {
      setUpdatingUser(null);
    }
  };


  /* ===================================================== */
  /* LOAD STATISTICS */
  /* ===================================================== */

  const loadStatisticsOnly = async () => {
    try {
      const response = await api.get(
        "/admin/statistics"
      );

      setStatistics(
        response.data
      );

    } catch (error) {
      console.error(
        "Statistics refresh error:",
        error
      );
    }
  };


  /* ===================================================== */
  /* FILTER USERS */
  /* ===================================================== */

  const filteredUsers = useMemo(() => {

    const normalizedSearch =
      search.trim().toLowerCase();

    return users.filter((user) => {

      const matchesSearch =
        !normalizedSearch ||
        user.name
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        user.email
          ?.toLowerCase()
          .includes(normalizedSearch);

      const matchesRole =
        roleFilter === "all" ||
        user.role === roleFilter;

      return (
        matchesSearch &&
        matchesRole
      );
    });

  }, [
    users,
    search,
    roleFilter,
  ]);


  /* ===================================================== */
  /* ADMIN ACCESS CHECK */
  /* ===================================================== */

  if (
    !loading &&
    currentUser &&
    currentUser.role !== "admin"
  ) {

    return (
      <div className="min-h-screen bg-zinc-950 px-6 py-16 text-white">

        <div className="mx-auto max-w-3xl">

          <div className="rounded-2xl border border-red-900/50 bg-red-950/20 p-10 text-center">

            <ShieldAlert
              size={48}
              className="mx-auto mb-5 text-red-400"
            />

            <h1 className="text-2xl font-bold">
              Administrator Access Required
            </h1>

            <p className="mt-3 text-zinc-400">
              Your account does not have permission
              to access the administration panel.
            </p>

          </div>

        </div>

      </div>
    );
  }


  /* ===================================================== */
  /* MAIN UI */
  /* ===================================================== */

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-white lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2">

              <ShieldCheck
                size={18}
                className="text-blue-400"
              />

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                EventFlow Admin
              </p>

            </div>

            <h1 className="text-4xl font-bold tracking-tight">
              User Management
            </h1>

            <p className="mt-2 text-zinc-400">
              Manage students, organizers and administrators.
            </p>

          </div>


          <button
            onClick={loadAdminData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm font-semibold transition hover:border-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>

        </div>


        {/* ================================================= */}
        {/* STATISTICS */}
        {/* ================================================= */}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            title="Total Users"
            value={statistics.total_users}
            icon={Users}
            description="Registered accounts"
          />

          <StatCard
            title="Students"
            value={statistics.students}
            icon={GraduationCap}
            description="Campus participants"
          />

          <StatCard
            title="Organizers"
            value={statistics.organizers}
            icon={UserCog}
            description="Event organizers"
          />

          <StatCard
            title="Administrators"
            value={statistics.admins}
            icon={ShieldCheck}
            description="Platform administrators"
          />

        </div>


        {/* ================================================= */}
        {/* USERS PANEL */}
        {/* ================================================= */}

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">

          {/* ================================================= */}
          {/* FILTER BAR */}
          {/* ================================================= */}

          <div className="border-b border-zinc-800 p-5">

            <div className="flex flex-col gap-4 lg:flex-row">

              <div className="relative flex-1">

                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search by name or email..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-blue-500"
                />

              </div>


              <div className="relative">

                <select
                  value={roleFilter}
                  onChange={(event) =>
                    setRoleFilter(
                      event.target.value
                    )
                  }
                  className="appearance-none rounded-xl border border-zinc-800 bg-zinc-950 py-3 pl-4 pr-10 text-sm text-white outline-none focus:border-blue-500"
                >

                  <option value="all">
                    All Roles
                  </option>

                  <option value="student">
                    Students
                  </option>

                  <option value="organizer">
                    Organizers
                  </option>

                  <option value="admin">
                    Administrators
                  </option>

                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />

              </div>

            </div>

          </div>


          {/* ================================================= */}
          {/* LOADING */}
          {/* ================================================= */}

          {loading ? (

            <div className="space-y-4 p-6">

              {Array.from({ length: 5 }).map(
                (_, index) => (

                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-xl bg-zinc-800/60"
                  />

                )
              )}

            </div>

          ) : filteredUsers.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <Users
                size={42}
                className="mx-auto mb-4 text-zinc-700"
              />

              <h2 className="text-lg font-semibold">
                No users found
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                Try changing your search or role filter.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px]">

                <thead>

                  <tr className="border-b border-zinc-800 text-left text-xs uppercase tracking-wider text-zinc-500">

                    <th className="px-6 py-4 font-medium">
                      User
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Email
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Current Role
                    </th>

                    <th className="px-6 py-4 text-right font-medium">
                      Change Role
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredUsers.map(
                    (user) => (

                      <UserRow
                        key={user.id}
                        user={user}
                        currentUser={currentUser}
                        updatingUser={
                          updatingUser
                        }
                        onRoleChange={
                          updateRole
                        }
                      />

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>


        {/* ================================================= */}
        {/* FOOTER */}
        {/* ================================================= */}

        <div className="mt-5 flex flex-col gap-2 text-sm text-zinc-600 sm:flex-row sm:items-center sm:justify-between">

          <span>
            Showing {filteredUsers.length} of{" "}
            {users.length} users
          </span>

          <span>
            Changes are saved immediately.
          </span>

        </div>

      </div>

    </div>
  );
}


/* ===================================================== */
/* STAT CARD */
/* ===================================================== */

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}) {

  return (

    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">

      <div className="mb-5 flex items-start justify-between">

        <div className="rounded-xl bg-blue-500/10 p-3">

          <Icon
            size={22}
            className="text-blue-400"
          />

        </div>

      </div>


      <p className="text-sm text-zinc-500">
        {title}
      </p>

      <p className="mt-1 text-3xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-600">
        {description}
      </p>

    </div>

  );
}


/* ===================================================== */
/* USER ROW */
/* ===================================================== */

function UserRow({
  user,
  currentUser,
  updatingUser,
  onRoleChange,
}) {

  const isCurrentUser =
    currentUser?.id === user.id;

  const isUpdating =
    updatingUser === user.id;


  return (

    <tr className="border-b border-zinc-800/70 last:border-b-0">

      {/* User */}

      <td className="px-6 py-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-sm font-bold text-blue-400">

            {getInitials(user.name)}

          </div>


          <div>

            <p className="font-medium text-white">

              {user.name}

              {isCurrentUser && (

                <span className="ml-2 rounded-full bg-blue-500/10 px-2 py-1 text-[10px] font-semibold text-blue-400">
                  YOU
                </span>

              )}

            </p>

            <p className="text-xs text-zinc-600">
              User #{user.id}
            </p>

          </div>

        </div>

      </td>


      {/* Email */}

      <td className="px-6 py-5">

        <span className="text-sm text-zinc-400">
          {user.email}
        </span>

      </td>


      {/* Role */}

      <td className="px-6 py-5">

        <RoleBadge
          role={user.role}
        />

      </td>


      {/* Change Role */}

      <td className="px-6 py-5 text-right">

        {isCurrentUser ? (

          <span className="text-xs text-zinc-600">
            Your account
          </span>

        ) : (

          <div className="relative inline-block">

            <select
              value={user.role}
              disabled={isUpdating}
              onChange={(event) =>
                onRoleChange(
                  user.id,
                  event.target.value
                )
              }
              className="appearance-none rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-9 text-sm text-white outline-none transition hover:border-zinc-700 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <option value="student">
                Student
              </option>

              <option value="organizer">
                Organizer
              </option>

              <option value="admin">
                Admin
              </option>

            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            {isUpdating && (

              <RefreshCw
                size={14}
                className="absolute -right-6 top-1/2 -translate-y-1/2 animate-spin text-blue-400"
              />

            )}

          </div>

        )}

      </td>

    </tr>
  );
}


/* ===================================================== */
/* ROLE BADGE */
/* ===================================================== */

function RoleBadge({ role }) {

  const styles = {
    student:
      "bg-zinc-800 text-zinc-300",

    organizer:
      "bg-blue-500/10 text-blue-400",

    admin:
      "bg-purple-500/10 text-purple-400",
  };


  return (

    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[role] ||
        "bg-zinc-800 text-zinc-300"
      }`}
    >
      {formatRole(role)}
    </span>

  );
}


/* ===================================================== */
/* HELPERS */
/* ===================================================== */

function formatRole(role) {

  if (!role) {
    return "Unknown";
  }

  return (
    role.charAt(0).toUpperCase() +
    role.slice(1).toLowerCase()
  );
}


function getInitials(name) {

  if (!name) {
    return "?";
  }

  const parts = name
    .trim()
    .split(/\s+/);

  if (parts.length === 1) {
    return parts[0]
      .charAt(0)
      .toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}