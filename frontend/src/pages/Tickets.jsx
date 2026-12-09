import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  QrCode,
  Ticket as TicketIcon,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import { toast } from "react-hot-toast";

import api from "../api/axios";


export default function Tickets() {

  const { ticketId } = useParams();

  const [ticket, setTicket] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [downloading, setDownloading] =
    useState(false);


  useEffect(() => {

    loadTicket();

  }, [ticketId]);


  const loadTicket = async () => {

    try {

      setLoading(true);

      const response = await api.get(
        `/tickets/${ticketId}`
      );

      setTicket(
        response.data
      );

    } catch (error) {

      console.error(
        "Failed to load ticket:",
        error
      );

      toast.error(
        error.response?.data?.detail ||
        "Unable to load ticket."
      );

    } finally {

      setLoading(false);

    }

  };


  const handleDownload = async () => {

    try {

      setDownloading(true);


      const response = await api.get(
        `/tickets/${ticketId}/download`,
        {
          responseType: "blob",
        }
      );


      const blobUrl =
        window.URL.createObjectURL(
          new Blob(
            [response.data],
            {
              type: "application/pdf",
            }
          )
        );


      const link =
        document.createElement("a");

      link.href = blobUrl;

      link.download =
        `${ticketId}.pdf`;

      document.body.appendChild(
        link
      );

      link.click();

      link.remove();

      window.URL.revokeObjectURL(
        blobUrl
      );


      toast.success(
        "Ticket downloaded."
      );

    } catch (error) {

      console.error(
        "Ticket download error:",
        error
      );

      toast.error(
        "Unable to download ticket."
      );

    } finally {

      setDownloading(false);

    }

  };


  if (loading) {

    return (

      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950">

        <div className="h-9 w-9 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500" />

      </div>

    );

  }


  if (!ticket) {
    return null;
  }


  const qrUrl =
    ticket.qr_code_path
      ? ticket.qr_code_path.startsWith(
          "http"
        )
        ? ticket.qr_code_path
        : `${api.defaults.baseURL}/${ticket.qr_code_path.replace(
            /^\/+/,
            ""
          )}`
      : null;


  return (

    <div className="min-h-screen bg-zinc-950 px-6 py-8 text-white lg:px-10">

      <div className="mx-auto max-w-4xl">


        {/* ================================================= */}
        {/* BACK */}
        {/* ================================================= */}

        <Link
          to="/my-registrations"
          className="mb-7 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >

          <ArrowLeft size={17} />

          Back to registrations

        </Link>


        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <div className="mb-8">

          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
            EventFlow
          </p>

          <h1 className="text-4xl font-bold">
            Your Ticket
          </h1>

          <p className="mt-2 text-zinc-400">
            Present this ticket during event check-in.
          </p>

        </div>


        {/* ================================================= */}
        {/* TICKET CARD */}
        {/* ================================================= */}

        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50">


          {/* Header */}

          <div className="border-b border-zinc-800 p-6 sm:p-8">

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

              <div>

                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">

                  <TicketIcon
                    size={14}
                  />

                  DIGITAL TICKET

                </div>

                <h2 className="text-3xl font-bold">
                  Ticket {ticket.ticket_id}
                </h2>

              </div>


              <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1.5 text-sm font-medium text-green-400">

                <CheckCircle2
                  size={16}
                />

                {ticket.checked_in
                  ? "Checked In"
                  : ticket.status}

              </div>

            </div>

          </div>


          {/* Body */}

          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_260px]">


            {/* Ticket details */}

            <div>


              <div className="grid gap-4 sm:grid-cols-2">


                <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

                  <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-600">

                    <CalendarDays
                      size={15}
                    />

                    Registration ID

                  </div>

                  <p className="font-medium text-white">
                    {ticket.ticket_id}
                  </p>

                </div>


                <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">

                  <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wider text-zinc-600">

                    <Clock
                      size={15}
                    />

                    Registered

                  </div>

                  <p className="font-medium text-white">
                    {ticket.registered_at
                      ? new Date(
                          ticket.registered_at
                        ).toLocaleString(
                          "en-IN"
                        )
                      : "—"}
                  </p>

                </div>

              </div>


              {/* QR */}

              <div className="mt-8 rounded-2xl border border-zinc-800 bg-white p-6">

                <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-900">

                  <QrCode
                    size={18}
                  />

                  Scan at Check-In

                </div>


                {qrUrl ? (

                  <div className="flex justify-center">

                    <img
                      src={qrUrl}
                      alt={`QR code for ${ticket.ticket_id}`}
                      className="h-56 w-56 object-contain"
                    />

                  </div>

                ) : (

                  <div className="flex h-56 items-center justify-center text-zinc-500">
                    QR code unavailable.
                  </div>

                )}

              </div>

            </div>


            {/* Actions */}

            <div>

              <div className="sticky top-24 space-y-3">


                <button
                  onClick={
                    handleDownload
                  }
                  disabled={
                    downloading
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {downloading ? (

                    <Loader2
                      size={18}
                      className="animate-spin"
                    />

                  ) : (

                    <Download
                      size={18}
                    />

                  )}

                  {downloading
                    ? "Downloading..."
                    : "Download PDF"}

                </button>


                {qrUrl && (

                  <a
                    href={qrUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-5 py-3.5 font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                  >

                    <ExternalLink
                      size={18}
                    />

                    Open QR Code

                  </a>

                )}


                <Link
                  to="/events"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-5 py-3.5 font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >

                  <MapPin
                    size={18}
                  />

                  Browse Events

                </Link>

              </div>

            </div>

          </div>


          {/* Footer */}

          <div className="border-t border-zinc-800 px-6 py-5 text-center text-xs text-zinc-600 sm:px-8">

            Present your QR code during event check-in.

          </div>

        </div>

      </div>

    </div>

  );

}