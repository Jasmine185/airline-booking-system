"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function PassengerLookup() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<"email" | "name" | "ref">(
    searchParams.has("name") ? "name" : searchParams.has("ref") ? "ref" : "email"
  );
  const [value, setValue] = useState(
    searchParams.get("email") ?? searchParams.get("name") ?? searchParams.get("ref") ?? ""
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    const params = new URLSearchParams({ [mode]: value.trim() });
    router.push(`/manage?${params.toString()}`);
  }

  const placeholders = {
    email: "e.g. jane@example.com",
    name: "e.g. Jane Smith",
    ref: "e.g. DF-AB1234",
  };

  const labels = {
    email: "Email Address",
    name: "Passenger Name",
    ref: "Booking Reference",
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Mode tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {(["email", "name", "ref"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setValue(""); }}
            className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
              mode === m
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {labels[m]}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type={mode === "email" ? "email" : "text"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholders[mode]}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button
          type="submit"
          className="bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors text-sm whitespace-nowrap"
        >
          Find Bookings
        </button>
      </div>
    </form>
  );
}
