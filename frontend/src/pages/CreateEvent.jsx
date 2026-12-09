import { useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  ImagePlus,
  Loader2,
  MapPin,
  Save,
  Users,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useForm,
} from "react-hook-form";

import { toast } from "react-hot-toast";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


export default function CreateEvent() {

  const navigate = useNavigate();

  const { user } = useAuth();

  const [poster, setPoster] = useState(null);

  const [creating, setCreating] = useState(false);

  const [uploadingPoster, setUploadingPoster] =
    useState(false);


  const role = String(
    user?.role || ""
  ).toUpperCase();


  const isAuthorized =
    role === "ADMIN" ||
    role === "ORGANIZER";


  const {
    register,
    handleSubmit,
    formState: {
      errors,
    },
  } = useForm();


  /*
   * ========================================================
   * POSTER SELECTION
   * ========================================================
   */

  const handlePosterChange = (event) => {

    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }


    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];


    if (
      !allowedTypes.includes(
        file.type
      )
    ) {

      toast.error(
        "Only JPG, JPEG and PNG images are allowed."
      );

      event.target.value = "";

      return;

    }


    if (
      file.size >
      5 * 1024 * 1024
    ) {

      toast.error(
        "Poster size should not exceed 5 MB."
      );

      event.target.value = "";

      return;

    }


    setPoster(file);

  };


  /*
   * ========================================================
   * CREATE EVENT
   * ========================================================
   */

  const onSubmit = async (data) => {

    if (!isAuthorized) {

      toast.error(
        "You are not authorized to create events."
      );

      return;

    }


    try {

      setCreating(true);


      /*
       * ================================================
       * CREATE EVENT
       * ================================================
       */

      const eventPayload = {

        title: data.title.trim(),

        description:
          data.description.trim(),

        venue:
          data.venue.trim(),

        date: data.date,

        time: data.time,

        capacity:
          Number(data.capacity),

        category:
          data.category.trim(),

        registration_deadline:
          data.registration_deadline ||
          null,

      };


      const response = await api.post(
        "/events/",
        eventPayload
      );


      const createdEvent =
        response.data;


      /*
       * ================================================
       * UPLOAD POSTER
       * ================================================
       */

      if (poster) {

        try {

          setUploadingPoster(true);


          const formData =
            new FormData();

          formData.append(
            "poster",
            poster
          );


          await api.post(
            `/events/${createdEvent.id}/poster`,
            formData,
            {
              headers: {
                "Content-Type":
                  "multipart/form-data",
              },
            }
          );

        } catch (posterError) {

          console.error(
            "Poster upload failed:",
            posterError
          );


          toast.error(
            posterError.response?.data?.detail ||
            "Event created, but poster upload failed."
          );


          navigate(
            `/events/${createdEvent.id}`
          );

          return;

        } finally {

          setUploadingPoster(false);

        }

      }


      toast.success(
        "Event created successfully!"
      );


      navigate(
        `/events/${createdEvent.id}`
      );

    } catch (error) {

      console.error(
        "Create event error:",
        error
      );


      toast.error(
        error.response?.data?.detail ||
        "Unable to create event."
      );

    } finally {

      setCreating(false);

    }

  };


  /*
   * ========================================================
   * UNAUTHORIZED
   * ========================================================
   */

  if (!isAuthorized) {

    return (

      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950 px-6">

        <div className="max-w-md text-center">

          <h1 className="text-2xl font-bold text-white">
            Access Denied
          </h1>

          <p className="mt-3 text-zinc-500">
            Only organizers and administrators
            can create events.
          </p>

          <Link
            to="/events"
            className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500"
          >
            Back to Events
          </Link>

        </div>

      </div>

    );

  }


  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-white lg:px-10">

      <div className="mx-auto max-w-4xl">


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
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8">

          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
            EventFlow
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            Create Event
          </h1>

          <p className="mt-2 text-zinc-400">
            Create a new campus event and open it
            for registrations.
          </p>

        </div>


        {/* ================================================= */}
        {/* FORM */}
        {/* ================================================= */}

        <form
          onSubmit={
            handleSubmit(onSubmit)
          }
          className="space-y-6"
        >


          {/* ================================================= */}
          {/* BASIC INFORMATION */}
          {/* ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">

            <div className="mb-6">

              <h2 className="text-xl font-semibold">
                Basic Information
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                Tell participants what your event is about.
              </p>

            </div>


            <div className="space-y-5">


              {/* Title */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Event Title
                </label>

                <input
                  type="text"
                  placeholder="e.g. Hackathon 2026"
                  {...register(
                    "title",
                    {
                      required:
                        "Event title is required",
                      minLength: {
                        value: 3,
                        message:
                          "Title must be at least 3 characters.",
                      },
                      maxLength: {
                        value: 100,
                        message:
                          "Title cannot exceed 100 characters.",
                      },
                    }
                  )}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                />

                {errors.title && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.title.message}
                  </p>

                )}

              </div>


              {/* Description */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Description
                </label>

                <textarea
                  rows={6}
                  placeholder="Describe the event, activities, eligibility, prizes, etc."
                  {...register(
                    "description",
                    {
                      required:
                        "Description is required",
                      minLength: {
                        value: 10,
                        message:
                          "Description must be at least 10 characters.",
                      },
                      maxLength: {
                        value: 1000,
                        message:
                          "Description cannot exceed 1000 characters.",
                      },
                    }
                  )}
                  className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                />

                {errors.description && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.description.message}
                  </p>

                )}

              </div>


              {/* Category */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Category
                </label>

                <input
                  type="text"
                  placeholder="e.g. Technical, Cultural, Sports"
                  {...register(
                    "category",
                    {
                      required:
                        "Category is required",
                      minLength: {
                        value: 3,
                        message:
                          "Category must be at least 3 characters.",
                      },
                      maxLength: {
                        value: 50,
                        message:
                          "Category cannot exceed 50 characters.",
                      },
                    }
                  )}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                />

                {errors.category && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.category.message}
                  </p>

                )}

              </div>

            </div>

          </section>


          {/* ================================================= */}
          {/* DATE / LOCATION */}
          {/* ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">

            <div className="mb-6">

              <h2 className="text-xl font-semibold">
                Date & Location
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                When and where will the event take place?
              </p>

            </div>


            <div className="grid gap-5 md:grid-cols-2">


              {/* Date */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Event Date
                </label>

                <div className="relative">

                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                  />

                  <input
                    type="date"
                    {...register(
                      "date",
                      {
                        required:
                          "Event date is required",
                      }
                    )}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-10 py-3 text-white outline-none transition focus:border-blue-500"
                  />

                </div>

                {errors.date && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.date.message}
                  </p>

                )}

              </div>


              {/* Time */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Event Time
                </label>

                <input
                  type="time"
                  {...register(
                    "time",
                    {
                      required:
                        "Event time is required",
                    }
                  )}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
                />

                {errors.time && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.time.message}
                  </p>

                )}

              </div>


              {/* Venue */}

              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Venue
                </label>

                <div className="relative">

                  <MapPin
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                  />

                  <input
                    type="text"
                    placeholder="e.g. Lecture Hall Complex"
                    {...register(
                      "venue",
                      {
                        required:
                          "Venue is required",
                        minLength: {
                          value: 2,
                          message:
                            "Venue must be at least 2 characters.",
                        },
                        maxLength: {
                          value: 100,
                          message:
                            "Venue cannot exceed 100 characters.",
                        },
                      }
                    )}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  />

                </div>

                {errors.venue && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.venue.message}
                  </p>

                )}

              </div>

            </div>

          </section>


          {/* ================================================= */}
          {/* REGISTRATION */}
          {/* ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">

            <div className="mb-6">

              <h2 className="text-xl font-semibold">
                Registration
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                Configure the participant limit and registration deadline.
              </p>

            </div>


            <div className="grid gap-5 md:grid-cols-2">


              {/* Capacity */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Capacity
                </label>

                <div className="relative">

                  <Users
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                  />

                  <input
                    type="number"
                    min="1"
                    placeholder="100"
                    {...register(
                      "capacity",
                      {
                        required:
                          "Capacity is required",
                        min: {
                          value: 1,
                          message:
                            "Capacity must be greater than 0.",
                        },
                        valueAsNumber: true,
                      }
                    )}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-10 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  />

                </div>

                {errors.capacity && (

                  <p className="mt-2 text-sm text-red-400">
                    {errors.capacity.message}
                  </p>

                )}

              </div>


              {/* Deadline */}

              <div>

                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Registration Deadline
                </label>

                <input
                  type="date"
                  {...register(
                    "registration_deadline"
                  )}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
                />

                <p className="mt-2 text-xs text-zinc-600">
                  Optional. Leave empty if there is no deadline.
                </p>

              </div>

            </div>

          </section>


          {/* ================================================= */}
          {/* POSTER */}
          {/* ================================================= */}

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">

            <div className="mb-6">

              <h2 className="text-xl font-semibold">
                Event Poster
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                Upload an optional event poster.
              </p>

            </div>


            <label className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-950/50 px-6 py-12 text-center transition hover:border-blue-500/50 hover:bg-zinc-950">

              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={
                  handlePosterChange
                }
                className="hidden"
              />


              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">

                <ImagePlus
                  size={26}
                />

              </div>


              {poster ? (

                <>

                  <p className="font-medium text-white">
                    {poster.name}
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    {(poster.size / 1024 / 1024).toFixed(2)} MB
                  </p>

                  <p className="mt-3 text-xs text-blue-400">
                    Click to choose another image
                  </p>

                </>

              ) : (

                <>

                  <p className="font-medium text-zinc-300">
                    Click to upload a poster
                  </p>

                  <p className="mt-2 text-sm text-zinc-600">
                    JPG, JPEG or PNG · Maximum 5 MB
                  </p>

                </>

              )}

            </label>

          </section>


          {/* ================================================= */}
          {/* ACTIONS */}
          {/* ================================================= */}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <Link
              to="/events"
              className="inline-flex items-center justify-center rounded-xl border border-zinc-800 px-6 py-3 font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-white"
            >
              Cancel
            </Link>


            <button
              type="submit"
              disabled={
                creating ||
                uploadingPoster
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {creating ||
              uploadingPoster ? (

                <>

                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  {uploadingPoster
                    ? "Uploading poster..."
                    : "Creating event..."}

                </>

              ) : (

                <>

                  <Save size={18} />

                  Create Event

                </>

              )}

            </button>

          </div>

        </form>

      </div>

    </div>

  );

}