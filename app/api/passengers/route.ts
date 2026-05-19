import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Booking from "@/models/Booking";

// GET /api/passengers?email=user@example.com  OR  ?name=John+Smith
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");
    const name = searchParams.get("name");

    if (!email && !name) {
      return NextResponse.json(
        { error: "Provide either email or name query parameter" },
        { status: 400 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};

    if (email) {
      query.passengerEmail = email.trim().toLowerCase();
    } else if (name) {
      // Case-insensitive partial match
      query.passengerName = { $regex: name.trim(), $options: "i" };
    }

    const bookings = await Booking.find(query)
      .sort({ bookedAt: -1 })
      .lean();

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch passenger bookings" }, { status: 500 });
  }
}
