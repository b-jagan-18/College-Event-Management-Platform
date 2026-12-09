import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";


export default function Home() {

  return (

    <div className="min-h-screen bg-zinc-950 text-white">

      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

      <nav className="border-b border-zinc-800/80">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">

          {/* Logo */}

          <Link
            to="/"
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">

              <CalendarDays size={21} />

            </div>

            <div>

              <div className="text-lg font-bold tracking-tight">
                EventFlow
              </div>

              <div className="text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                IIT Hyderabad
              </div>

            </div>

          </Link>


          {/* Navigation */}

          <div className="flex items-center gap-3">

            <Link
              to="/login"
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
            >
              Sign in
            </Link>


            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Create account
            </Link>

          </div>

        </div>

      </nav>


      {/* ================================================= */}
      {/* HERO */}
      {/* ================================================= */}

      <main>

        <section className="relative overflow-hidden">

          {/* Background glow */}

          <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />


          <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-24 lg:px-8 lg:pb-32 lg:pt-32">

            <div className="mx-auto max-w-4xl text-center">


              {/* Institute */}

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-4 py-2">

                <span className="h-2 w-2 rounded-full bg-blue-500" />

                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
                  IIT Hyderabad
                </span>

              </div>


              {/* Heading */}

              <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">

                Everything happening

                <span className="block text-blue-500">
                  on campus.
                </span>

              </h1>


              {/* Description */}

              <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400 sm:text-xl">

                Discover campus events, manage registrations,
                generate digital tickets and streamline event
                operations — all from one platform.

              </p>


              {/* CTA */}

              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

                <Link
                  to="/login"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-500 sm:w-auto"
                >

                  Get started

                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />

                </Link>


                <Link
                  to="/register"
                  className="w-full rounded-xl border border-zinc-700 px-7 py-3.5 text-center font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-900 sm:w-auto"
                >
                  Create an account
                </Link>

              </div>

            </div>


            {/* ================================================= */}
            {/* PLATFORM PREVIEW */}
            {/* ================================================= */}

            <div className="mx-auto mt-20 max-w-5xl">

              <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70 shadow-2xl shadow-black/30">

                {/* Browser header */}

                <div className="flex items-center gap-2 border-b border-zinc-800 px-5 py-4">

                  <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />

                  <div className="ml-4 flex-1 rounded-md bg-zinc-950 px-4 py-1.5 text-xs text-zinc-600">
                    eventflow.local/dashboard
                  </div>

                </div>


                {/* Dashboard preview */}

                <div className="grid min-h-[300px] grid-cols-1 md:grid-cols-[190px_1fr]">

                  {/* Sidebar */}

                  <div className="hidden border-r border-zinc-800 bg-zinc-950/50 p-5 md:block">

                    <div className="mb-7 text-sm font-bold">
                      EventFlow
                    </div>


                    <div className="space-y-2">

                      <div className="rounded-lg bg-blue-600/10 px-3 py-2 text-sm text-blue-400">
                        Dashboard
                      </div>

                      <div className="px-3 py-2 text-sm text-zinc-600">
                        Events
                      </div>

                      <div className="px-3 py-2 text-sm text-zinc-600">
                        Registrations
                      </div>

                      <div className="px-3 py-2 text-sm text-zinc-600">
                        Tickets
                      </div>

                    </div>

                  </div>


                  {/* Main preview */}

                  <div className="p-6 sm:p-8">

                    <div className="mb-6">

                      <p className="text-xs uppercase tracking-widest text-blue-400">
                        EVENTFLOW
                      </p>

                      <h3 className="mt-2 text-2xl font-bold">
                        Your campus, organized.
                      </h3>

                    </div>


                    <div className="grid gap-4 sm:grid-cols-3">

                      <PreviewCard
                        icon={<CalendarDays size={20} />}
                        title="Events"
                        value="Discover"
                      />

                      <PreviewCard
                        icon={<Ticket size={20} />}
                        title="Tickets"
                        value="Digital"
                      />

                      <PreviewCard
                        icon={<Users size={20} />}
                        title="Participants"
                        value="Manage"
                      />

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ================================================= */}
        {/* FEATURES */}
        {/* ================================================= */}

        <section className="border-t border-zinc-900 bg-zinc-950">

          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8">

            <div className="max-w-2xl">

              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                One platform
              </p>

              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Everything your campus needs.
              </h2>

              <p className="mt-4 text-zinc-400">
                From discovering an event to checking in at the venue,
                EventFlow keeps the entire process connected.
              </p>

            </div>


            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              <FeatureCard
                icon={<CalendarDays size={22} />}
                title="Event Management"
                description="Create, update and manage campus events from one place."
              />

              <FeatureCard
                icon={<Ticket size={22} />}
                title="Digital Tickets"
                description="Generate tickets automatically after registration."
              />

              <FeatureCard
                icon={<QrCode size={22} />}
                title="QR Check-in"
                description="Verify participants quickly at the event venue."
              />

              <FeatureCard
                icon={<ShieldCheck size={22} />}
                title="Role-based Access"
                description="Students, organizers and administrators get appropriate access."
              />

            </div>

          </div>

        </section>


        {/* ================================================= */}
        {/* FINAL CTA */}
        {/* ================================================= */}

        <section className="border-t border-zinc-900">

          <div className="mx-auto max-w-4xl px-6 py-24 text-center">

            <CheckCircle2
              size={34}
              className="mx-auto text-blue-500"
            />

            <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
              Ready to get started?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-zinc-400">
              Sign in to your EventFlow account or create one
              to start exploring campus events.
            </p>


            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

              <Link
                to="/login"
                className="rounded-xl bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
              >
                Sign in
              </Link>

              <Link
                to="/register"
                className="rounded-xl border border-zinc-700 px-7 py-3.5 font-semibold text-zinc-200 transition hover:bg-zinc-900"
              >
                Create account
              </Link>

            </div>

          </div>

        </section>

      </main>


      {/* ================================================= */}
      {/* FOOTER */}
      {/* ================================================= */}

      <footer className="border-t border-zinc-900">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">

          <p>
            © {new Date().getFullYear()} EventFlow · IIT Hyderabad
          </p>

          <p>
            Campus events. One platform.
          </p>

        </div>

      </footer>

    </div>

  );
}


/* ================================================= */
/* PREVIEW CARD */
/* ================================================= */

function PreviewCard({
  icon,
  title,
  value,
}) {

  return (

    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">

      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
        {icon}
      </div>

      <p className="text-sm text-zinc-500">
        {title}
      </p>

      <p className="mt-1 text-lg font-semibold text-white">
        {value}
      </p>

    </div>

  );

}


/* ================================================= */
/* FEATURE CARD */
/* ================================================= */

function FeatureCard({
  icon,
  title,
  description,
}) {

  return (

    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 transition hover:border-zinc-700 hover:bg-zinc-900/60">

      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
        {icon}
      </div>

      <h3 className="font-semibold text-white">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-zinc-500">
        {description}
      </p>

    </div>

  );

}