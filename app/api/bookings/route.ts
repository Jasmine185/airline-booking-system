import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";
import mongoose from "mongoose";

function generateBookingRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "DF-";
  for (let i = 0; i < 6; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}

// POST /api/bookings
export async function POST(req: NextRequest) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await connectDB();

    const body = await req.json();
    const { flightId, passengerName, passengerEmail, passengerPhone, seats } = body;

    if (!flightId || !passengerName || !passengerEmail) {
      await session.abortTransaction();
      return NextResponse.json(
        { error: "flightId, passengerName, and passengerEmail are required" },
        { status: 400 }
      );
    }

    const seatsRequested = parseInt(seats) || 1;
    if (seatsRequested < 1 || seatsRequested > 6) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Invalid seat count" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(passengerEmail)) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Fetch and lock the schedule
    const flight = await Schedule.findById(flightId).session(session);
    if (!flight) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Flight not found" }, { status: 404 });
    }

    if (flight.status !== "scheduled") {
      await session.abortTransaction();
      return NextResponse.json({ error: "Flight is not available for booking" }, { status: 400 });
    }

    if (flight.departureTime <= new Date()) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Cannot book a past flight" }, { status: 400 });
    }

    const availableSeats = flight.capacity - flight.bookedSeats;
    if (availableSeats < seatsRequested) {
      await session.abortTransaction();
      return NextResponse.json(
        { error: `Only ${availableSeats} seat(s) available on this flight` },
        { status: 409 }
      );
    }

    // Generate unique booking reference (retry up to 5 times on collision)
    let bookingRef = "";
    for (let i = 0; i < 5; i++) {
      const candidate = generateBookingRef();
      const existing = await Booking.findOne({ bookingRef: candidate }).session(session);
      if (!existing) {
        bookingRef = candidate;
        break;
      }
    }
    if (!bookingRef) {
      await session.abortTransaction();
      return NextResponse.json({ error: "Could not generate booking reference" }, { status: 500 });
    }

    const totalPrice = flight.price * seatsRequested;

    const booking = await Booking.create(
      [
        {
          bookingRef,
          scheduleId: flight._id,
          flightNumber: flight.flightNumber,
          origin: flight.origin,
          destination: flight.destination,
          departureTime: flight.departureTime,
          arrivalTime: flight.arrivalTime,
          aircraft: flight.aircraft,
          passengerName: passengerName.trim(),
          passengerEmail: passengerEmail.trim().toLowerCase(),
          passengerPhone: passengerPhone?.trim() ?? "",
          seats: seatsRequested,
          price: flight.price,
          totalPrice,
          status: "confirmed",
        },
      ],
      { session }
    );

    // Increment bookedSeats on the schedule
    await Schedule.findByIdAndUpdate(
      flightId,
      { $inc: { bookedSeats: seatsRequested } },
      { session }
    );

    await session.commitTransaction();

    return NextResponse.json({ booking: booking[0] }, { status: 201 });
  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    return NextResponse.json({ error: "Booking failed" }, { status: 500 });
  } finally {
    session.endSession();
  }
}
