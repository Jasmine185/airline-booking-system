import Link from "next/link";
import { Suspense } from "react";
import SearchForm from "./components/SearchForm";

const routes = [
  { from: "Auckland", to: "Sydney", freq: "Weekly Fri/Sun", icon: "✈", desc: "Prestige service aboard the SyberJet SJ30i" },
  { from: "Auckland", to: "Rotorua", freq: "Twice daily Mon–Fri", icon: "✈", desc: "Express shuttle service with Cirrus SF50" },
  { from: "Auckland", to: "Great Barrier Island", freq: "3× weekly Mon/Wed/Fri", icon: "✈", desc: "Island hopping with Cirrus SF50" },
  { from: "Auckland", to: "Chatham Islands", freq: "Twice weekly Tue/Fri", icon: "✈", desc: "Remote Pacific service with HondaJet Elite" },
  { from: "Auckland", to: "Lake Tekapo", freq: "Weekly Mon/Tue", icon: "✈", desc: "South Island scenic with HondaJet Elite" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-sky-700 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4 tracking-tight">
            Fly in Luxury from Auckland
          </h1>
          <p className="text-blue-200 text-xl mb-10 max-w-2xl mx-auto">
            Private jet experiences on scheduled routes across New Zealand and beyond.
            Your journey starts at Dairy Flat Airport.
          </p>

          {/* Search card */}
          <div className="bg-white text-slate-800 rounded-2xl shadow-2xl p-6 max-w-2xl mx-auto">
            <h2 className="text-lg font-semibold text-slate-700 mb-4 text-left">
              Search Available Flights
            </h2>
            <Suspense fallback={<div className="h-24 animate-pulse bg-slate-100 rounded-lg" />}>
              <SearchForm />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Routes */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Our Routes</h2>
        <p className="text-slate-500 mb-8">
          Dairy Flat Airways operates five exclusive routes from NZNE.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {routes.map((r) => (
            <div
              key={r.to}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="text-3xl mb-3">{r.icon}</div>
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
                {r.freq}
              </div>
              <div className="font-bold text-slate-800 text-lg mb-1">
                {r.from} → {r.to}
              </div>
              <p className="text-slate-500 text-sm">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fleet */}
      <section className="bg-blue-900 text-white py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-2">Our Fleet</h2>
          <p className="text-blue-200 mb-8">Small, exclusive, and perfectly appointed.</p>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { name: "SyberJet SJ30i", seats: 6, note: "Prestige — Sydney route" },
              { name: "Cirrus SF50", seats: 4, note: "2 aircraft — Rotorua & Great Barrier" },
              { name: "HondaJet Elite", seats: 5, note: "2 aircraft — Chatham Islands & Tekapo" },
            ].map((a) => (
              <div key={a.name} className="bg-blue-800 rounded-xl p-5">
                <div className="text-2xl mb-2">🛩</div>
                <div className="font-bold text-lg">{a.name}</div>
                <div className="text-blue-300 text-sm mt-1">{a.seats} passengers · {a.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="max-w-5xl mx-auto px-4 py-16 flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/flights"
          className="inline-block bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-800 transition-colors text-center"
        >
          Browse All Flights
        </Link>
        <Link
          href="/manage"
          className="inline-block bg-slate-700 text-white font-semibold px-8 py-3 rounded-lg hover:bg-slate-800 transition-colors text-center"
        >
          Manage My Bookings
        </Link>
      </section>
    </div>
  );
}
