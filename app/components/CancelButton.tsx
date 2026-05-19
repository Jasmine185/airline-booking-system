"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  bookingRef: string;
}

export default function CancelButton({ bookingRef }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${bookingRef}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Cancellation failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex flex-col gap-2">
        {error && <p className="text-red-600 text-xs">{error}</p>}
        <div className="flex gap-2">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="flex-1 bg-red-600 text-white font-semibold px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors text-sm disabled:opacity-50"
          >
            {loading ? "Cancelling..." : "Yes, Cancel"}
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={loading}
            className="flex-1 bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-lg hover:bg-slate-200 transition-colors text-sm"
          >
            Keep Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex-1 bg-red-50 text-red-700 font-semibold border border-red-200 px-5 py-2.5 rounded-lg hover:bg-red-100 transition-colors text-sm"
    >
      Cancel Booking
    </button>
  );
}
