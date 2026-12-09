import { useState } from "react";

import {
  CalendarDays,
  Lock,
  Mail,
  User,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useForm,
} from "react-hook-form";

import { toast } from "react-hot-toast";

import { useAuth } from "../context/AuthContext";


export default function Register() {

  const navigate = useNavigate();

  const { register: registerUser } =
    useAuth();

  const [submitting, setSubmitting] =
    useState(false);


  const {
    register,
    handleSubmit,
    watch,
    formState: {
      errors,
    },
  } = useForm();


  const password =
    watch("password");


  const onSubmit = async (data) => {

    try {

      setSubmitting(true);


      await registerUser({
        name: data.name.trim(),
        email: data.email.trim(),
        password: data.password,
      });


      toast.success(
        "Account created successfully!"
      );


      navigate("/login");


    } catch (error) {

      console.error(
        "Registration error:",
        error
      );


      toast.error(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Unable to create account."
      );


    } finally {

      setSubmitting(false);

    }

  };


  return (

    <div className="flex min-h-screen bg-zinc-950">


      {/* ================================================= */}
      {/* LEFT PANEL */}
      {/* ================================================= */}

      <div className="hidden flex-1 items-center justify-center border-r border-zinc-800 bg-zinc-900/40 lg:flex">

        <div className="max-w-md px-10">


          <div className="mb-8 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">

              <CalendarDays
                size={23}
              />

            </div>

            <span className="text-xl font-semibold text-white">
              EventFlow
            </span>

          </div>


          <h1 className="text-5xl font-bold leading-tight text-white">

            Your campus events.

            <span className="text-blue-500">
              {" "}One platform.
            </span>

          </h1>


          <p className="mt-6 text-lg leading-8 text-zinc-400">

            Discover events, register instantly,
            get digital tickets and check in
            seamlessly.

          </p>

        </div>

      </div>


      {/* ================================================= */}
      {/* REGISTER */}
      {/* ================================================= */}

      <div className="flex w-full items-center justify-center px-6 py-10 lg:w-[520px]">

        <div className="w-full max-w-md">


          {/* Header */}

          <div className="mb-8">

            <h2 className="text-3xl font-bold text-white">
              Create your account
            </h2>

            <p className="mt-2 text-zinc-400">
              Join EventFlow and discover campus events.
            </p>

          </div>


          {/* Form */}

          <form
            onSubmit={
              handleSubmit(onSubmit)
            }
            className="space-y-5"
          >


            {/* ================================================= */}
            {/* NAME */}
            {/* ================================================= */}

            <div>

              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Full Name
              </label>


              <div className="relative">

                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />


                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  {...register(
                    "name",
                    {
                      required:
                        "Name is required",

                      minLength: {
                        value: 2,
                        message:
                          "Name must be at least 2 characters.",
                      },

                      maxLength: {
                        value: 100,
                        message:
                          "Name cannot exceed 100 characters.",
                      },
                    }
                  )}
                />

              </div>


              {errors.name && (

                <p className="mt-1 text-sm text-red-400">
                  {errors.name.message}
                </p>

              )}

            </div>


            {/* ================================================= */}
            {/* EMAIL */}
            {/* ================================================= */}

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
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  {...register(
                    "email",
                    {
                      required:
                        "Email is required",

                      pattern: {
                        value:
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message:
                          "Enter a valid email address.",
                      },
                    }
                  )}
                />

              </div>


              {errors.email && (

                <p className="mt-1 text-sm text-red-400">
                  {errors.email.message}
                </p>

              )}

            </div>


            {/* ================================================= */}
            {/* PASSWORD */}
            {/* ================================================= */}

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
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  {...register(
                    "password",
                    {
                      required:
                        "Password is required",

                      minLength: {
                        value: 8,
                        message:
                          "Password must be at least 8 characters.",
                      },
                    }
                  )}
                />

              </div>


              {errors.password && (

                <p className="mt-1 text-sm text-red-400">
                  {errors.password.message}
                </p>

              )}

            </div>


            {/* ================================================= */}
            {/* CONFIRM PASSWORD */}
            {/* ================================================= */}

            <div>

              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Confirm Password
              </label>


              <div className="relative">

                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />


                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  {...register(
                    "confirmPassword",
                    {
                      required:
                        "Please confirm your password.",

                      validate: (value) =>
                        value === password ||
                        "Passwords do not match.",
                    }
                  )}
                />

              </div>


              {errors.confirmPassword && (

                <p className="mt-1 text-sm text-red-400">
                  {errors.confirmPassword.message}
                </p>

              )}

            </div>


            {/* ================================================= */}
            {/* SUBMIT */}
            {/* ================================================= */}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {submitting
                ? "Creating account..."
                : "Create account"}

            </button>

          </form>


          {/* ================================================= */}
          {/* LOGIN */}
          {/* ================================================= */}

          <p className="mt-6 text-center text-sm text-zinc-500">

            Already have an account?{" "}

            <Link
              to="/login"
              className="font-medium text-blue-400 hover:text-blue-300"
            >
              Sign in
            </Link>

          </p>


        </div>

      </div>

    </div>

  );

}