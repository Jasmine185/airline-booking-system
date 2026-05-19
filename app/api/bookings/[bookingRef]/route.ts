import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Schedule from "@/models/Schedule";
import mongoose from "mongoose";

type Params = { params: Promise<{ bookingRef: string }> };

// GET /api/bookings/:bookingRef
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await connectDB();
    const { bookingRef } = await params;

    const booking = await Booking.findOne({
      bookingRef: bookingRef.toUpperCase(),
    }).lean();

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

// DELETE /api/bookings/:bookingRef — cancel booking
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await connectDB();
    const { bookingRef } = await params;

    const booking = await Booking.findOne({
      bookingRef: bookingRef.toUpperCase(),
    }).session(session);

    if (!booking) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.status === "cancelled") {
      await session.abortTransaction();
      return NextResponse.json({ error: "Booking is already cancelled" }, { status: 400 });
    }

    if (booking.departureTime <= new Date()) {
      await session.abortTransaction();
      return NextResponse.json(
        { error: "Cannot cancel a booking for a past or departed flight" },
        { status: 400 }
      );
    }

    await Booking.findByIdAndUpdate(
      booking._id,
      { status: "cancelled" },
      { session }
    );

    // Restore seats on schedule
    await Schedule.findByIdAndUpdate(
      booking.scheduleId,
      { $inc: { bookedSeats: -booking.seats } },
      { session }
    );

    await session.commitTransaction();

    return NextResponse.json({ message: "Booking cancelled successfully", bookingRef });
  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    return NextResponse.json({ error: "Cancellation failed" }, { status: 500 });
  } finally {
    session.endSession();
  }
}
