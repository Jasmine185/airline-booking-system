import { notFound } from "next/navigation";
import BookingForm from "@/app/components/BookingForm";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import { AIRPORTS, formatDateTime, formatDate, formatDuration, getDurationMinutes } from "@/lib/airports";
import mongoose from "mongoose";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FlightDetailPage({ params }: PageProps) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  await connectDB();
  const raw = await Schedule.findById(id).lean();
  if (!raw) notFound();

  const flight = {
    _id: String(raw._id),
    flightNumber: raw.flightNumber,
    origin: raw.origin,
    destination: raw.destination,
    departureTime: raw.departureTime.toISOString(),
    arrivalTime: raw.arrivalTime.toISOString(),
    aircraft: raw.aircraft,
    capacity: raw.capacity,
    bookedSeats: raw.bookedSeats,
    price: raw.price,
    status: raw.status,
  };

  const origin = AIRPORTS[flight.origin];
  const dest = AIRPORTS[flight.destination];
  const depTz = origin?.timezone ?? "Pacific/Auckland";
  const arrTz = dest?.timezone ?? "Pacific/Auckland";
  const duration = getDurationMinutes(flight.departureTime, flight.arrivalTime);
  const available = flight.capacity - flight.bookedSeats;
  const isFull = available === 0;
  const isPast = new Date(flight.departureTime) <= new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <div className="text-sm text-blue-700 font-semibold mb-1">Flight Details</div>
        <h1 className="text-3xl font-bold text-slate-800">
          {origin?.city ?? flight.origin} → {dest?.city ?? flight.destination}
        </h1>
        <p className="text-slate-500 mt-1">{formatDate(flight.departureTime, depTz)}</p>
      </div>

      {/* Flight summary card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="bg-slate-100 text-slate-700 font-bold text-sm px-2 py-0.5 rounded">
            {flight.flightNumber}
          </span>
          <span className="text-slate-400 text-sm">{flight.aircraft}</span>
        </div>

        {/* Times */}
        <div className="flex items-center gap-4 py-4">
          <div className="text-center min-w-[100px]">
            <div className="text-3xl font-bold text-slate-800">
              {new Intl.DateTimeFormat("en-NZ", {
                timeZone: depTz,
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).format(new Date(flight.departureTime))}
            </div>
            <div className="text-sm font-semibold text-slate-600 mt-0.5">{flight.origin}</div>
            <div className="text-xs text-slate-400">{origin?.city}</div>
            <div className="text-xs text-slate-400">{origin?.name}</div>
          </div>

          <div className="flex-1 flex flex-col items-center text-slate-400 text-xs gap-1">
            <span className="font-medium">{formatDuration(duration)}</span>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-slate-300" />
              <span className="text-base">✈</span>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
          </div>

          <div className="text-center min-w-[100px]">
            <div className="text-3xl font-bold text-slate-800">
              {new Intl.DateTimeFormat("en-NZ", {
                timeZone: arrTz,
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).format(new Date(flight.arrivalTime))}
            </div>
            <div className="text-sm font-semibold text-slate-600 mt-0.5">{flight.destination}</div>
            <div className="text-xs text-slate-400">{dest?.city}</div>
            <div className="text-xs text-slate-400">{dest?.name}</div>
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-sm">
          <div>
            <div className="text-xs text-slate-400 mb-0.5">Departure (local)</div>
            <div className="font-medium text-slate-700">
              {formatDateTime(flight.departureTime, depTz)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-0.5">Arrival (local)</div>
            <div className="font-medium text-slate-700">
              {formatDateTime(flight.arrivalTime, arrTz)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-0.5">Seats Available</div>
            <div
              className={`font-bold ${
                available === 0
                  ? "text-red-600"
                  : available <= 2
                  ? "text-amber-600"
                  : "text-green-600"
              }`}
            >
              {available} / {flight.capacity}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-0.5">Price per Person</div>
            <div className="font-bold text-blue-700 text-lg">
              NZD {flight.price.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Booking form or status message */}
      {isPast ? (
        <div className="bg-slate-100 text-slate-600 rounded-xl p-6 text-center">
          This flight has already departed.
        </div>
      ) : isFull ? (
        <div className="bg-red-50 text-red-700 rounded-xl p-6 text-center font-semibold">
          This flight is fully booked.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Passenger Details</h2>
          <BookingForm
            flightId={flight._id}
            maxSeats={available}
            pricePerSeat={flight.price}
          />
        </div>
      )}
    </div>
  );
}
