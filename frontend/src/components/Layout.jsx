import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Ticket,
  UserCog,
  Users,
  X,
} from "lucide-react";

import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


export default function Layout() {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);


  const role = String(
    user?.role || ""
  ).toUpperCase();


  const isAdmin = role === "ADMIN";
  const isOrganizer = role === "ORGANIZER";
  const isStudent = role === "STUDENT";


  const handleLogout = () => {

    logout();

    navigate("/login");

  };


  /*
   * ========================================================
   * NAVIGATION
   * ========================================================
   */

  const navigation = [];


  /*
   * Common
   */

  navigation.push({
    label: "Dashboard",
    icon: LayoutDashboard,
    path: isAdmin
      ? "/admin"
      : "/dashboard",
  });


  /*
   * Students
   */

  if (isStudent) {

    navigation.push(
      {
        label: "Events",
        icon: CalendarDays,
        path: "/events",
      },
      {
        label: "My Registrations",
        icon: ClipboardCheck,
        path: "/my-registrations",
      },
      {
        label: "My Tickets",
        icon: Ticket,
        path: "/tickets",
      }
    );

  }


  /*
   * Organizers
   */

  if (isOrganizer) {

    navigation.push(
      {
        label: "Events",
        icon: CalendarDays,
        path: "/events",
      },
      {
        label: "Registrations",
        icon: Users,
        path: "/registrations",
      },
      {
        label: "Tickets",
        icon: Ticket,
        path: "/tickets",
      },
      {
        label: "Check-In",
        icon: ClipboardCheck,
        path: "/checkin",
      },
      {
        label: "Export",
        icon: Download,
        path: "/export",
      }
    );

  }


  /*
   * Admin
   */

  if (isAdmin) {

    navigation.push(
      {
        label: "Events",
        icon: CalendarDays,
        path: "/events",
      },
      {
        label: "Registrations",
        icon: Users,
        path: "/registrations",
      },
      {
        label: "Tickets",
        icon: Ticket,
        path: "/tickets",
      },
      {
        label: "Check-In",
        icon: ClipboardCheck,
        path: "/checkin",
      },
      {
        label: "Export",
        icon: Download,
        path: "/export",
      }
    );

  }


  return (

    <div className="min-h-screen bg-zinc-950 text-white">


      {/* ================================================= */}
      {/* MOBILE OVERLAY */}
      {/* ================================================= */}

      {mobileOpen && (

        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />

      )}


      {/* ================================================= */}
      {/* SIDEBAR */}
      {/* ================================================= */}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          w-64
          flex-col
          border-r
          border-zinc-800
          bg-zinc-950
          transition-transform
          duration-200
          lg:translate-x-0
          ${mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
          }
        `}
      >


        {/* ================================================= */}
        {/* LOGO */}
        {/* ================================================= */}

        <div className="flex h-20 items-center justify-between border-b border-zinc-800 px-5">

          <Link
            to={isAdmin ? "/admin" : "/dashboard"}
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">

              <CalendarDays size={21} />

            </div>


            <div>

              <div className="font-bold tracking-tight">
                EventFlow
              </div>

              <div className="text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                IIT Hyderabad
              </div>

            </div>

          </Link>


          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-900 hover:text-white lg:hidden"
          >

            <X size={20} />

          </button>

        </div>


        {/* ================================================= */}
        {/* NAVIGATION */}
        {/* ================================================= */}

        <nav className="flex-1 overflow-y-auto px-3 py-6">

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600">
            Main Menu
          </p>


          <div className="space-y-1">

            {navigation.map((item) => {

              const Icon = item.icon;

              return (

                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard" || item.path === "/admin"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-2.5
                    text-sm
                    font-medium
                    transition
                    ${
                      isActive
                        ? "bg-blue-600/10 text-blue-400"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }
                    `
                  }
                >

                  <Icon size={18} />

                  <span>
                    {item.label}
                  </span>

                </NavLink>

              );

            })}

          </div>


          {/* ================================================= */}
          {/* ADMINISTRATION */}
          {/* ================================================= */}

          {isAdmin && (

            <div className="mt-8">

              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600">
                Administration
              </p>


              <div className="space-y-1">

                <NavLink
                  to="/admin/users"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-2.5
                    text-sm
                    font-medium
                    transition
                    ${
                      isActive
                        ? "bg-blue-600/10 text-blue-400"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }
                    `
                  }
                >

                  <UserCog size={18} />

                  <span>
                    Users
                  </span>

                </NavLink>


                <NavLink
                  to="/admin/statistics"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-3
                    py-2.5
                    text-sm
                    font-medium
                    transition
                    ${
                      isActive
                        ? "bg-blue-600/10 text-blue-400"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }
                    `
                  }
                >

                  <BarChart3 size={18} />

                  <span>
                    Statistics
                  </span>

                </NavLink>

              </div>

            </div>

          )}

        </nav>


        {/* ================================================= */}
        {/* USER SECTION */}
        {/* ================================================= */}

        <div className="border-t border-zinc-800 p-3">


          <div className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-sm font-semibold text-blue-400">

              {user?.name
                ?.charAt(0)
                ?.toUpperCase() || "U"}

            </div>


            <div className="min-w-0">

              <p className="truncate text-sm font-medium text-white">
                {user?.name || "User"}
              </p>

              <p className="truncate text-xs text-zinc-600">
                {user?.email || ""}
              </p>

            </div>

          </div>


          <div className="mb-2 px-3">

            <span className="inline-flex rounded-full bg-blue-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-400">
              {role}
            </span>

          </div>


          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
          >

            <LogOut size={18} />

            <span>
              Logout
            </span>

          </button>

        </div>

      </aside>


      {/* ================================================= */}
      {/* MAIN AREA */}
      {/* ================================================= */}

      <div className="lg:pl-64">


        {/* ================================================= */}
        {/* MOBILE HEADER */}
        {/* ================================================= */}

        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-zinc-800 bg-zinc-950/90 px-4 backdrop-blur lg:hidden">

          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >

            <Menu size={22} />

          </button>


          <div className="ml-3 font-semibold">
            EventFlow
          </div>

        </header>


        {/* ================================================= */}
        {/* PAGE */}
        {/* ================================================= */}

        <main>

          <Outlet />

        </main>

      </div>

    </div>

  );

}