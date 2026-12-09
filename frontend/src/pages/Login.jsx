import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { CalendarDays, Lock, Mail } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);

      const user = await login(
        data.email,
        data.password
      );

      toast.success("Welcome back!");

      const role = String(user.role || "").toUpperCase();

      console.log("Logged in user:", user);
      console.log("User role:", role);

      if (role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (error) {
      console.error("Login error:", error);

      toast.error(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-950">

      {/* Left panel */}

      <div className="hidden flex-1 items-center justify-center border-r border-zinc-800 bg-zinc-900/40 lg:flex">

        <div className="max-w-md px-10">

          <div className="mb-8 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
              <CalendarDays size={23} />
            </div>

            <span className="text-xl font-semibold text-white">
              EventFlow
            </span>

          </div>

          <h1 className="text-5xl font-bold leading-tight text-white">
            Everything happening
            <span className="text-blue-500">
              {" "}on campus.
            </span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-zinc-400">
            Discover events, manage registrations,
            generate tickets and check in participants
            from one platform.
          </p>

        </div>

      </div>

      {/* Login */}

      <div className="flex w-full items-center justify-center px-6 lg:w-[520px]">

        <div className="w-full max-w-md">

          <div className="mb-8">

            <h2 className="text-3xl font-bold text-white">
              Welcome back
            </h2>

            <p className="mt-2 text-zinc-400">
              Sign in to your EventFlow account.
            </p>

          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >

            {/* Email */}

            <div>

              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Email
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition focus:border-blue-500"
                  {...register("email", {
                    required: "Email is required",
                  })}
                />

              </div>

              {errors.email && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.email.message}
                </p>
              )}

            </div>

            {/* Password */}

            <div>

              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition focus:border-blue-500"
                  {...register("password", {
                    required: "Password is required",
                  })}
                />

              </div>

              {errors.password && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.password.message}
                </p>
              )}

            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Signing in..."
                : "Sign in"}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-medium text-blue-400 hover:text-blue-300"
            >
              Create one
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}