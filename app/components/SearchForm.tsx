"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const AIRPORT_OPTIONS = [
  { value: "", label: "Any airport" },
  { value: "NZNE", label: "NZNE – Dairy Flat (Auckland)" },
  { value: "YSSY", label: "YSSY – Sydney" },
  { value: "NZRO", label: "NZRO – Rotorua" },
  { value: "NZGB", label: "NZGB – Claris (Great Barrier Island)" },
  { value: "NZCI", label: "NZCI – Tuuta (Chatham Islands)" },
  { value: "NZTL", label: "NZTL – Lake Tekapo" },
];

export default function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [origin, setOrigin] = useState(searchParams.get("origin") ?? "");
  const [destination, setDestination] = useState(searchParams.get("destination") ?? "");
  const [date, setDate] = useState(searchParams.get("date") ?? "");

  const today = new Date().toISOString().split("T")[0];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin) params.set("origin", origin);
    if (destination) params.set("destination", destination);
    if (date) params.set("date", date);
    router.push(`/flights?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            From
          </label>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {AIRPORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            To
          </label>
          <select
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {AIRPORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Travel Date (NZ time)
        </label>
        <input
          type="date"
          value={date}
          min={today}
          onChange={(e) => setDate(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-full sm:w-56"
        />
      </div>

      <button
        type="submit"
        className="bg-blue-700 text-white font-semibold rounded-lg px-6 py-2.5 hover:bg-blue-800 transition-colors mt-1 w-full sm:w-auto self-end"
      >
        Search Flights
      </button>
    </form>
  );
}
