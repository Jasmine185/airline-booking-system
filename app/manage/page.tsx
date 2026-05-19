import { Suspense } from "react";
import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Booking from "@/models/Booking";
import PassengerLookup from "@/app/components/PassengerLookup";
import { AIRPORTS, formatDateTime, formatDuration, getDurationMinutes } from "@/lib/airports";

interface BookingData {
  _id: string;
  bookingRef: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  seats: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  bookedAt: string;
}

function BookingRow({ booking }: { booking: BookingData }) {
  const origin = AIRPORTS[booking.origin];
  const dest = AIRPORTS[booking.destination];
  const depTz = origin?.timezone ?? "Pacific/Auckland";
  const duration = getDurationMinutes(booking.departureTime, booking.arrivalTime);
  const isPast = new Date(booking.departureTime) <= new Date();

  return (
    <div
      className={`bg-white border rounded-xl p-4 flex flex-col sm:flex-row justify-between gap-3 shadow-sm ${
        booking.status === "cancelled" ? "opacity-60" : ""
      }`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-sm tracking-wider">
            {booking.bookingRef}
          </span>
          <span className="text-xs text-slate-400">{booking.flightNumber}</span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded ${
              booking.status === "cancelled"
                ? "bg-red-100 text-red-700"
                : isPast
                ? "bg-slate-100 text-slate-500"
                : "bg-green-100 text-green-700"
            }`}
          >
            {booking.status === "cancelled" ? "Cancelled" : isPast ? "Completed" : "Confirmed"}
          </span>
        </div>
        <div className="text-base font-semibold text-slate-800">
          {origin?.city ?? booking.origin} → {dest?.city ?? booking.destination}
        </div>
        <div className="text-sm text-slate-500 mt-0.5">
          {formatDateTime(booking.departureTime, depTz)} · {formatDuration(duration)} ·{" "}
          {booking.seats} seat{booking.seats > 1 ? "s" : ""}
        </div>
      </div>
      <div className="flex flex-col items-end justify-between gap-2 min-w-[110px]">
        <div className="font-bold text-blue-700 text-lg">
          NZD {booking.totalPrice.toLocaleString()}
        </div>
        <Link
          href={`/bookings/${booking.bookingRef}`}
          className="text-sm bg-blue-700 text-white font-semibold px-4 py-1.5 rounded-lg hover:bg-blue-800 transition-colors"
        >
          View / Cancel
        </Link>
      </div>
    </div>
  );
}

async function BookingList({ searchParams }: { searchParams: Record<string, string> }) {
  const email = searchParams.email?.trim().toLowerCase();
  const name = searchParams.name?.trim();
  const ref = searchParams.ref?.trim();

  if (ref) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-500 mb-4">Redirecting to booking details...</p>
        <Link
          href={`/bookings/${ref.toUpperCase()}`}
          className="bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-800 transition-colors"
        >
          View Booking {ref.toUpperCase()}
        </Link>
      </div>
    );
  }

  if (!email && !name) return null;

  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};
  if (email) {
    query.passengerEmail = email;
  } else if (name) {
    query.passengerName = { $regex: name, $options: "i" };
  }

  const raws = await Booking.find(query).sort({ bookedAt: -1 }).lean();

  const bookings: BookingData[] = raws.map((b) => ({
    _id: String(b._id),
    bookingRef: b.bookingRef,
    flightNumber: b.flightNumber,
    origin: b.origin,
    destination: b.destination,
    departureTime: b.departureTime.toISOString(),
    arrivalTime: b.arrivalTime.toISOString(),
    seats: b.seats,
    totalPrice: b.totalPrice,
    status: b.status as "confirmed" | "cancelled",
    bookedAt: b.bookedAt.toISOString(),
  }));

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <div className="text-4xl mb-3">📋</div>
        <p className="font-medium">No bookings found</p>
        <p className="text-sm mt-1">
          Check the {email ? "email address" : "passenger name"} and try again.
        </p>
      </div>
    );
  }

  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  return (
    <div>
      <p className="text-sm text-slate-500 mb-4">
        {bookings.length} booking{bookings.length !== 1 ? "s" : ""} found for{" "}
        <strong>{email ?? name}</strong>
      </p>

      {confirmed.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Active Bookings ({confirmed.length})
          </h3>
          <div className="flex flex-col gap-3">
            {confirmed.map((b) => (
              <BookingRow key={b._id} booking={b} />
            ))}
          </div>
        </div>
      )}

      {cancelled.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Cancelled ({cancelled.length})
          </h3>
          <div className="flex flex-col gap-3">
            {cancelled.map((b) => (
              <BookingRow key={b._id} booking={b} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

export default async function ManagePage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">My Bookings</h1>
      <p className="text-slate-500 mb-8">
        Look up your bookings by email address, passenger name, or booking reference.
      </p>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-8">
        <Suspense fallback={<div className="h-16 animate-pulse bg-slate-100 rounded-lg" />}>
          <PassengerLookup />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="text-center py-8 text-slate-400">
            <div className="text-3xl animate-pulse mb-2">📋</div>
            <p>Looking up bookings...</p>
          </div>
        }
      >
        <BookingList searchParams={params} />
      </Suspense>
    </div>
  );
}
