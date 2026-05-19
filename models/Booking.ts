import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema({
  bookingRef: { type: String, required: true, unique: true, index: true },
  scheduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Schedule",
    required: true,
  },
  flightNumber: { type: String, required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  aircraft: { type: String, required: true },
  passengerName: { type: String, required: true },
  passengerEmail: { type: String, required: true, index: true },
  passengerPhone: { type: String, default: "" },
  seats: { type: Number, default: 1 },
  price: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ["confirmed", "cancelled"],
    default: "confirmed",
  },
  bookedAt: { type: Date, default: Date.now },
});

BookingSchema.index({ passengerEmail: 1, status: 1 });
BookingSchema.index({ passengerName: 1 });

export default mongoose.models.Booking ||
  mongoose.model("Booking", BookingSchema);
