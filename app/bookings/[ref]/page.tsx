import { notFound } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Booking from "@/models/Booking";
import { AIRPORTS, formatDateTime, formatDate, formatDuration, getDurationMinutes } from "@/lib/airports";
import CancelButton from "@/app/components/CancelButton";

interface PageProps {
  params: Promise<{ ref: string }>;
}

export default async function BookingConfirmationPage({ params }: PageProps) {
  const { ref } = await params;

  await connectDB();
  const raw = await Booking.findOne({ bookingRef: ref.toUpperCase() }).lean();
  if (!raw) notFound();

  const booking = {
    _id: String(raw._id),
    bookingRef: raw.bookingRef,
    flightNumber: raw.flightNumber,
    origin: raw.origin,
    destination: raw.destination,
    departureTime: raw.departureTime.toISOString(),
    arrivalTime: raw.arrivalTime.toISOString(),
    aircraft: raw.aircraft,
    passengerName: raw.passengerName,
    passengerEmail: raw.passengerEmail,
    passengerPhone: raw.passengerPhone ?? "",
    seats: raw.seats,
    price: raw.price,
    totalPrice: raw.totalPrice,
    status: raw.status as "confirmed" | "cancelled",
    bookedAt: raw.bookedAt.toISOString(),
  };

  const origin = AIRPORTS[booking.origin];
  const dest = AIRPORTS[booking.destination];
  const depTz = origin?.timezone ?? "Pacific/Auckland";
  const arrTz = dest?.timezone ?? "Pacific/Auckland";
  const duration = getDurationMinutes(booking.departureTime, booking.arrivalTime);
  const isCancelled = booking.status === "cancelled";
  const isPast = new Date(booking.departureTime) <= new Date();

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Status banner */}
      {isCancelled ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700 font-semibold text-center">
          This booking has been cancelled.
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-green-800 text-center">
          <div className="text-2xl mb-1">✓</div>
          <div className="font-bold text-lg">Booking Confirmed!</div>
          <div className="text-sm text-green-700 mt-1">
            Confirmation recorded for <strong>{booking.passengerEmail}</strong>
          </div>
        </div>
      )}

      {/* Invoice card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-blue-900 text-white p-5 flex justify-between items-start">
          <div>
            <div className="text-xs text-blue-300 uppercase tracking-wider mb-1">
              Dairy Flat Airways · Booking Invoice
            </div>
            <div className="text-2xl font-bold tracking-widest">{booking.bookingRef}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-blue-300">Booked on</div>
            <div className="text-sm">
              {new Intl.DateTimeFormat("en-NZ", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Pacific/Auckland",
              }).format(new Date(booking.bookedAt))}
            </div>
          </div>
        </div>

        {/* Route */}
        <div className="p-5 border-b border-slate-100">
          <div className="text-xs text-slate-400 uppercase tracking-wide mb-3">Flight</div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-slate-800">
                {new Intl.DateTimeFormat("en-NZ", {
                  timeZone: depTz,
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }).format(new Date(booking.departureTime))}
              </div>
              <div className="text-sm font-semibold text-slate-600">{booking.origin}</div>
              <div className="text-xs text-slate-400">{origin?.city}</div>
            </div>

            <div className="flex-1 flex flex-col items-center text-slate-400 text-xs gap-1">
              <span>{formatDuration(duration)}</span>
              <div className="w-full flex items-center gap-1">
                <div className="flex-1 h-px bg-slate-300" />
                <span className="text-sm">✈</span>
                <div className="flex-1 h-px bg-slate-300" />
              </div>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">
                {booking.flightNumber}
              </span>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-slate-800">
                {new Intl.DateTimeFormat("en-NZ", {
                  timeZone: arrTz,
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }).format(new Date(booking.arrivalTime))}
              </div>
              <div className="text-sm font-semibold text-slate-600">{booking.destination}</div>
              <div className="text-xs text-slate-400">{dest?.city}</div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-slate-400">Departure: </span>
              <span className="text-slate-700 font-medium">
                {formatDateTime(booking.departureTime, depTz)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Arrival: </span>
              <span className="text-slate-700 font-medium">
                {formatDateTime(booking.arrivalTime, arrTz)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Aircraft: </span>
              <span className="text-slate-700 font-medium">{booking.aircraft}</span>
            </div>
            <div>
              <span className="text-slate-400">Date: </span>
              <span className="text-slate-700 font-medium">
                {formatDate(booking.departureTime, depTz)}
              </span>
            </div>
          </div>
        </div>

        {/* Passenger */}
        <div className="p-5 border-b border-slate-100">
          <div className="text-xs text-slate-400 uppercase tracking-wide mb-3">Passenger</div>
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <div>
              <div className="text-slate-400 text-xs">Name</div>
              <div className="font-semibold text-slate-800">{booking.passengerName}</div>
            </div>
            <div>
              <div className="text-slate-400 text-xs">Email</div>
              <div className="font-medium text-slate-700">{booking.passengerEmail}</div>
            </div>
            {booking.passengerPhone && (
              <div>
                <div className="text-slate-400 text-xs">Phone</div>
                <div className="font-medium text-slate-700">{booking.passengerPhone}</div>
              </div>
            )}
          </div>
        </div>

        {/* Price summary */}
        <div className="p-5 border-b border-slate-100">
          <div className="text-xs text-slate-400 uppercase tracking-wide mb-3">Price Summary</div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600">
              NZD {booking.price.toLocaleString()} × {booking.seats} passenger
              {booking.seats > 1 ? "s" : ""}
            </span>
            <span className="text-slate-700 font-medium">
              NZD {(booking.price * booking.seats).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-slate-100">
            <span>Total</span>
            <span className="text-blue-700">NZD {booking.totalPrice.toLocaleString()}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="p-5 flex flex-col sm:flex-row gap-3">
          <Link
            href="/flights"
            className="flex-1 text-center bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-800 transition-colors text-sm"
          >
            Book Another Flight
          </Link>
          <Link
            href="/manage"
            className="flex-1 text-center bg-slate-100 text-slate-700 font-semibold px-5 py-2.5 rounded-lg hover:bg-slate-200 transition-colors text-sm"
          >
            View My Bookings
          </Link>
          {!isCancelled && !isPast && (
            <CancelButton bookingRef={booking.bookingRef} />
          )}
        </div>
      </div>
    </div>
  );
}
