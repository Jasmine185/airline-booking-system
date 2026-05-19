import { Suspense } from "react";
import Link from "next/link";
import SearchForm from "../components/SearchForm";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import { AIRPORTS, formatTime, formatDate, formatDuration, getDurationMinutes } from "@/lib/airports";

interface Flight {
  _id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  aircraft: string;
  capacity: number;
  bookedSeats: number;
  price: number;
  status: string;
}

async function searchFlights(params: Record<string, string>): Promise<Flight[]> {
  await connectDB();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = { status: "scheduled" };

  if (params.origin) query.origin = params.origin.toUpperCase();
  if (params.destination) query.destination = params.destination.toUpperCase();

  if (params.date) {
    // User date is a NZ calendar date; search 24h window shifted by NZT offset
    const searchDate = new Date(params.date);
    const startUTC = new Date(searchDate);
    startUTC.setUTCHours(-12, 0, 0, 0); // midnight NZT = noon prev day UTC
    const endUTC = new Date(startUTC);
    endUTC.setUTCHours(startUTC.getUTCHours() + 24);
    query.departureTime = { $gte: startUTC, $lt: endUTC };
  } else {
    query.departureTime = { $gte: new Date() };
  }

  const flights = await Schedule.find(query)
    .sort({ departureTime: 1 })
    .limit(100)
    .lean();

  return flights.map((f) => ({
    ...f,
    _id: String(f._id),
    departureTime: f.departureTime.toISOString(),
    arrivalTime: f.arrivalTime.toISOString(),
  }));
}

function FlightCard({ flight }: { flight: Flight }) {
  const origin = AIRPORTS[flight.origin];
  const dest = AIRPORTS[flight.destination];
  const depTz = origin?.timezone ?? "Pacific/Auckland";
  const arrTz = dest?.timezone ?? "Pacific/Auckland";
  const duration = getDurationMinutes(flight.departureTime, flight.arrivalTime);
  const available = flight.capacity - flight.bookedSeats;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col sm:flex-row justify-between gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="font-bold text-slate-700 text-sm bg-slate-100 px-2 py-0.5 rounded">
            {flight.flightNumber}
          </span>
          <span className="text-xs text-slate-400">{flight.aircraft}</span>
          {available === 0 && (
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-semibold">
              FULL
            </span>
          )}
          {available > 0 && available <= 2 && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-semibold">
              {available} seat{available > 1 ? "s" : ""} left
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-800">
              {formatTime(flight.departureTime, depTz)}
            </div>
            <div className="text-xs font-semibold text-slate-500">{flight.origin}</div>
            <div className="text-xs text-slate-400">{origin?.city}</div>
          </div>

          <div className="flex-1 flex flex-col items-center text-slate-400 text-xs gap-1">
            <span>{formatDuration(duration)}</span>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-slate-300" />
              <span>✈</span>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-slate-800">
              {formatTime(flight.arrivalTime, arrTz)}
            </div>
            <div className="text-xs font-semibold text-slate-500">{flight.destination}</div>
            <div className="text-xs text-slate-400">{dest?.city}</div>
          </div>
        </div>

        <div className="text-xs text-slate-400 mt-2">
          {formatDate(flight.departureTime, depTz)}
        </div>
      </div>

      <div className="flex flex-col items-end justify-between min-w-[120px]">
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-700">
            NZD {flight.price.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400">per person</div>
        </div>
        {available > 0 ? (
          <Link
            href={`/flights/${flight._id}`}
            className="bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors"
          >
            Book Now
          </Link>
        ) : (
          <span className="text-slate-400 text-sm font-medium">Sold Out</span>
        )}
      </div>
    </div>
  );
}

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

async function FlightResults({ params }: { params: Record<string, string> }) {
  const flights = await searchFlights(params);

  if (flights.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <div className="text-5xl mb-4">✈</div>
        <p className="text-lg font-medium">No flights found</p>
        <p className="text-sm mt-1">
          Try adjusting your search or removing the date filter to see all upcoming flights.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate-500">
        {flights.length} flight{flights.length !== 1 ? "s" : ""} found
      </p>
      {flights.map((f) => (
        <FlightCard key={f._id} flight={f} />
      ))}
    </div>
  );
}

export default async function FlightsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Search Flights</h1>

      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-8 shadow-sm">
        <Suspense fallback={<div className="h-24 animate-pulse bg-slate-100 rounded-lg" />}>
          <SearchForm />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="text-center py-16 text-slate-400">
            <div className="text-4xl animate-pulse">✈</div>
            <p className="mt-3">Searching flights...</p>
          </div>
        }
      >
        <FlightResults params={params} />
      </Suspense>
    </div>
  );
}
