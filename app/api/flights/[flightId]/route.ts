import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";

// GET /api/flights/:flightId
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ flightId: string }> }
) {
  try {
    await connectDB();
    const { flightId } = await params;

    const flight = await Schedule.findById(flightId).lean();
    if (!flight) {
      return NextResponse.json({ error: "Flight not found" }, { status: 404 });
    }

    return NextResponse.json({ flight });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch flight" }, { status: 500 });
  }
}
