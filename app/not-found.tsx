import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-6">✈</div>
      <h1 className="text-3xl font-bold text-slate-800 mb-3">Page Not Found</h1>
      <p className="text-slate-500 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex gap-3 justify-center">
        <Link
          href="/"
          className="bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-800 transition-colors"
        >
          Home
        </Link>
        <Link
          href="/flights"
          className="bg-slate-100 text-slate-700 font-semibold px-6 py-2.5 rounded-lg hover:bg-slate-200 transition-colors"
        >
          Search Flights
        </Link>
      </div>
    </div>
  );
}
