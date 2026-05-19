import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";

function setNZT(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  d.setUTCHours(hour - 12, minute, 0, 0);
  return d;
}

function setNZCHT(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  const totalMinutesUTC = hour * 60 + minute - (12 * 60 + 45);
  d.setUTCHours(0, totalMinutesUTC, 0, 0);
  return d;
}

function setAEST(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  d.setUTCHours(hour - 10, minute, 0, 0);
  return d;
}

function getWeeklyDate(startDate: Date, dayOfWeek: number, weekOffset: number): Date {
  const d = new Date(startDate);
  d.setUTCHours(0, 0, 0, 0);
  const currentDay = d.getUTCDay();
  const daysUntil = (dayOfWeek - currentDay + 7) % 7;
  d.setUTCDate(d.getUTCDate() + daysUntil + weekOffset * 7);
  return d;
}

export async function GET() {
  try {
    await connectDB();
    await Schedule.deleteMany({});

    const today = new Date();
    const WEEKS = 8;
    const schedules = [];

    // Route 1: Sydney - SyberJet SJ30i, 6 seats
    for (let w = 0; w < WEEKS; w++) {
      const friday = getWeeklyDate(today, 5, w);
      const returnSunday = new Date(friday);
      returnSunday.setUTCDate(friday.getUTCDate() + 2);

      schedules.push({
        flightNumber: "DF101",
        origin: "NZNE",
        destination: "YSSY",
        aircraft: "SyberJet SJ30i",
        capacity: 6,
        price: 2200,
        departureTime: setNZT(friday, 10, 0),
        arrivalTime: setAEST(friday, 13, 30),
        bookedSeats: 0,
        status: "scheduled",
      });

      schedules.push({
        flightNumber: "DF102",
        origin: "YSSY",
        destination: "NZNE",
        aircraft: "SyberJet SJ30i",
        capacity: 6,
        price: 2200,
        departureTime: setAEST(returnSunday, 14, 0),
        arrivalTime: setNZT(returnSunday, 19, 0),
        bookedSeats: 0,
        status: "scheduled",
      });
    }

    // Route 2: Rotorua - Cirrus SF50, 4 seats
    const weekdays = [1, 2, 3, 4, 5];
    for (let w = 0; w < WEEKS; w++) {
      for (const day of weekdays) {
        const d = getWeeklyDate(today, day, w);

        schedules.push({ flightNumber: "DF201", origin: "NZNE", destination: "NZRO", aircraft: "Cirrus SF50", capacity: 4, price: 350, departureTime: setNZT(d, 6, 30), arrivalTime: setNZT(d, 7, 15), bookedSeats: 0, status: "scheduled" });
        schedules.push({ flightNumber: "DF202", origin: "NZRO", destination: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 350, departureTime: setNZT(d, 8, 30), arrivalTime: setNZT(d, 9, 15), bookedSeats: 0, status: "scheduled" });
        schedules.push({ flightNumber: "DF203", origin: "NZNE", destination: "NZRO", aircraft: "Cirrus SF50", capacity: 4, price: 350, departureTime: setNZT(d, 16, 0), arrivalTime: setNZT(d, 16, 45), bookedSeats: 0, status: "scheduled" });
        schedules.push({ flightNumber: "DF204", origin: "NZRO", destination: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 350, departureTime: setNZT(d, 18, 0), arrivalTime: setNZT(d, 18, 45), bookedSeats: 0, status: "scheduled" });
      }
    }

    // Route 3: Great Barrier Island - Cirrus SF50, 4 seats
    for (let w = 0; w < WEEKS; w++) {
      for (const day of [1, 3, 5]) {
        const d = getWeeklyDate(today, day, w);
        schedules.push({ flightNumber: "DF301", origin: "NZNE", destination: "NZGB", aircraft: "Cirrus SF50", capacity: 4, price: 500, departureTime: setNZT(d, 9, 0), arrivalTime: setNZT(d, 9, 40), bookedSeats: 0, status: "scheduled" });
      }
      for (const day of [2, 4, 6]) {
        const d = getWeeklyDate(today, day, w);
        schedules.push({ flightNumber: "DF302", origin: "NZGB", destination: "NZNE", aircraft: "Cirrus SF50", capacity: 4, price: 500, departureTime: setNZT(d, 9, 0), arrivalTime: setNZT(d, 9, 40), bookedSeats: 0, status: "scheduled" });
      }
    }

    // Route 4: Chatham Islands - HondaJet Elite, 5 seats
    for (let w = 0; w < WEEKS; w++) {
      for (const day of [2, 5]) {
        const d = getWeeklyDate(today, day, w);
        schedules.push({ flightNumber: "DF401", origin: "NZNE", destination: "NZCI", aircraft: "HondaJet Elite", capacity: 5, price: 1200, departureTime: setNZT(d, 8, 0), arrivalTime: setNZCHT(d, 10, 15), bookedSeats: 0, status: "scheduled" });
      }
      for (const day of [3, 6]) {
        const d = getWeeklyDate(today, day, w);
        schedules.push({ flightNumber: "DF402", origin: "NZCI", destination: "NZNE", aircraft: "HondaJet Elite", capacity: 5, price: 1200, departureTime: setNZCHT(d, 10, 0), arrivalTime: setNZT(d, 13, 15), bookedSeats: 0, status: "scheduled" });
      }
    }

    // Route 5: Lake Tekapo - HondaJet Elite, 5 seats
    for (let w = 0; w < WEEKS; w++) {
      const monday = getWeeklyDate(today, 1, w);
      const tuesday = getWeeklyDate(today, 2, w);

      schedules.push({ flightNumber: "DF501", origin: "NZNE", destination: "NZTL", aircraft: "HondaJet Elite", capacity: 5, price: 800, departureTime: setNZT(monday, 10, 0), arrivalTime: setNZT(monday, 12, 30), bookedSeats: 0, status: "scheduled" });
      schedules.push({ flightNumber: "DF502", origin: "NZTL", destination: "NZNE", aircraft: "HondaJet Elite", capacity: 5, price: 800, departureTime: setNZT(tuesday, 10, 0), arrivalTime: setNZT(tuesday, 12, 0), bookedSeats: 0, status: "scheduled" });
    }

    await Schedule.insertMany(schedules);

    return NextResponse.json({
      message: `Seed completed: ${schedules.length} flights inserted across ${WEEKS} weeks`,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
