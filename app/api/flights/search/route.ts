import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";

// GET /api/flights/search?origin=NZNE&destination=YSSY&date=2024-05-24
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const origin = searchParams.get("origin");
    const destination = searchParams.get("destination");
    const date = searchParams.get("date");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = { status: "scheduled" };

    if (origin) query.origin = origin.toUpperCase();
    if (destination) query.destination = destination.toUpperCase();

    if (date) {
      // Match flights departing on the given calendar date (NZT = UTC+12)
      // The user selects a date in NZ local time, so we search a 24h UTC window
      // NZT date "2024-05-24" spans UTC from 2024-05-23T12:00 to 2024-05-24T12:00
      const searchDate = new Date(date);
      const startUTC = new Date(searchDate);
      startUTC.setUTCHours(0, 0, 0, 0);
      // Shift back 12h to cover the NZT day start (midnight NZT = noon previous day UTC)
      startUTC.setUTCHours(startUTC.getUTCHours() - 12);
      const endUTC = new Date(startUTC);
      endUTC.setUTCHours(startUTC.getUTCHours() + 24);

      query.departureTime = { $gte: startUTC, $lt: endUTC };
    } else {
      // Default: only future flights
      query.departureTime = { $gte: new Date() };
    }

    const flights = await Schedule.find(query)
      .sort({ departureTime: 1 })
      .limit(100)
      .lean();

    return NextResponse.json({ flights });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
