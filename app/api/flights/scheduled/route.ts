import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";

// GET /api/flights/scheduled?limit=50&page=1
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 200);
    const page = Math.max(parseInt(searchParams.get("page") ?? "1"), 1);
    const skip = (page - 1) * limit;

    const [flights, total] = await Promise.all([
      Schedule.find({ status: "scheduled", departureTime: { $gte: new Date() } })
        .sort({ departureTime: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Schedule.countDocuments({ status: "scheduled", departureTime: { $gte: new Date() } }),
    ]);

    return NextResponse.json({ flights, total, page, limit });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch schedules" }, { status: 500 });
  }
}
