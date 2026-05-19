import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema({
  flightNumber: { type: String, required: true, index: true },
  origin: { type: String, required: true, index: true },
  destination: { type: String, required: true, index: true },
  departureTime: { type: Date, required: true, index: true },
  arrivalTime: { type: Date, required: true },
  aircraft: { type: String, required: true },
  capacity: { type: Number, required: true },
  bookedSeats: { type: Number, default: 0 },
  price: { type: Number, required: true },
  status: {
    type: String,
    enum: ["scheduled", "cancelled", "completed"],
    default: "scheduled",
  },
});

ScheduleSchema.index({ origin: 1, destination: 1, departureTime: 1 });

export default mongoose.models.Schedule ||
  mongoose.model("Schedule", ScheduleSchema);