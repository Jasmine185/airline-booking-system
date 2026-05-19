import { connectDB } from "./mongodb";
import Schedule from "../models/Schedule";

// NZT = UTC+12: to get UTC from NZT, subtract 12 hours
function setNZT(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  d.setUTCHours(hour - 12, minute, 0, 0);
  return d;
}

// NZCHT = UTC+12:45: to get UTC from NZCHT, subtract 12h45m
function setNZCHT(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  const totalMinutesUTC = hour * 60 + minute - (12 * 60 + 45);
  d.setUTCHours(0, totalMinutesUTC, 0, 0);
  return d;
}

// AEST = UTC+10: to get UTC from AEST, subtract 10 hours
function setAEST(dateMidnightUTC: Date, hour: number, minute: number): Date {
  const d = new Date(dateMidnightUTC);
  d.setUTCHours(hour - 10, minute, 0, 0);
  return d;
}

// Get date (midnight UTC) for the next occurrence of dayOfWeek from startDate, then offset by weekOffset weeks
// dayOfWeek: 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu,5=Fri,6=Sat
function getWeeklyDate(startDate: Date, dayOfWeek: number, weekOffset: number): Date {
  const d = new Date(startDate);
  d.setUTCHours(0, 0, 0, 0);
  const currentDay = d.getUTCDay();
  const daysUntil = (dayOfWeek - currentDay + 7) % 7;
  d.setUTCDate(d.getUTCDate() + daysUntil + weekOffset * 7);
  return d;
}

async function seed() {
  await connectDB();
  await Schedule.deleteMany({});

  const today = new Date();
  const WEEKS = 8;
  const schedules = [];

  // -------------------------
  // Route 1: Sydney (SyberJet SJ30i, 6 seats, NZD 2200)
  // DF101: NZNE → YSSY, Friday 10:00 NZT → Friday 11:30 AEST (3.5h westbound)
  // DF102: YSSY → NZNE, Sunday 14:00 AEST → Sunday 19:00 NZT (3h eastbound)
  // -------------------------
  for (let w = 0; w < WEEKS; w++) {
    const friday = getWeeklyDate(today, 5, w);
    const sunday = getWeeklyDate(today, 0, w);
    // Ensure Sunday is after Friday (i.e. the Sunday of the same week or next)
    // The "return" Sunday is 2 days after Friday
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
      arrivalTime: setAEST(friday, 13, 30), // arrive 13:30 AEST same calendar day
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

  // -------------------------
  // Route 2: Rotorua (Cirrus SF50, 4 seats, NZD 350)
  // DF201: NZNE → NZRO, Mon–Fri 06:30 NZT → 07:15 NZT (45 min)
  // DF202: NZRO → NZNE, Mon–Fri 08:30 NZT → 09:15 NZT (45 min)
  // DF203: NZNE → NZRO, Mon–Fri 16:00 NZT → 16:45 NZT (45 min)
  // DF204: NZRO → NZNE, Mon–Fri 18:00 NZT → 18:45 NZT (45 min)
  // -------------------------
  const weekdays = [1, 2, 3, 4, 5]; // Mon=1 ... Fri=5
  for (let w = 0; w < WEEKS; w++) {
    for (const day of weekdays) {
      const d = getWeeklyDate(today, day, w);

      schedules.push({
        flightNumber: "DF201",
        origin: "NZNE",
        destination: "NZRO",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 350,
        departureTime: setNZT(d, 6, 30),
        arrivalTime: setNZT(d, 7, 15),
        bookedSeats: 0,
        status: "scheduled",
      });

      schedules.push({
        flightNumber: "DF202",
        origin: "NZRO",
        destination: "NZNE",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 350,
        departureTime: setNZT(d, 8, 30),
        arrivalTime: setNZT(d, 9, 15),
        bookedSeats: 0,
        status: "scheduled",
      });

      schedules.push({
        flightNumber: "DF203",
        origin: "NZNE",
        destination: "NZRO",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 350,
        departureTime: setNZT(d, 16, 0),
        arrivalTime: setNZT(d, 16, 45),
        bookedSeats: 0,
        status: "scheduled",
      });

      schedules.push({
        flightNumber: "DF204",
        origin: "NZRO",
        destination: "NZNE",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 350,
        departureTime: setNZT(d, 18, 0),
        arrivalTime: setNZT(d, 18, 45),
        bookedSeats: 0,
        status: "scheduled",
      });
    }
  }

  // -------------------------
  // Route 3: Great Barrier Island (Cirrus SF50, 4 seats, NZD 500)
  // DF301: NZNE → NZGB, Mon/Wed/Fri 09:00 NZT → 09:40 NZT (40 min)
  // DF302: NZGB → NZNE, Tue/Thu/Sat 09:00 NZT → 09:40 NZT (40 min)
  // -------------------------
  const gbiOutboundDays = [1, 3, 5]; // Mon, Wed, Fri
  const gbiReturnDays = [2, 4, 6]; // Tue, Thu, Sat

  for (let w = 0; w < WEEKS; w++) {
    for (const day of gbiOutboundDays) {
      const d = getWeeklyDate(today, day, w);
      schedules.push({
        flightNumber: "DF301",
        origin: "NZNE",
        destination: "NZGB",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 500,
        departureTime: setNZT(d, 9, 0),
        arrivalTime: setNZT(d, 9, 40),
        bookedSeats: 0,
        status: "scheduled",
      });
    }
    for (const day of gbiReturnDays) {
      const d = getWeeklyDate(today, day, w);
      schedules.push({
        flightNumber: "DF302",
        origin: "NZGB",
        destination: "NZNE",
        aircraft: "Cirrus SF50",
        capacity: 4,
        price: 500,
        departureTime: setNZT(d, 9, 0),
        arrivalTime: setNZT(d, 9, 40),
        bookedSeats: 0,
        status: "scheduled",
      });
    }
  }

  // -------------------------
  // Route 4: Chatham Islands (HondaJet Elite, 5 seats, NZD 1200)
  // DF401: NZNE → NZCI, Tue/Fri 08:00 NZT → 10:15 NZCHT (2h eastbound)
  // DF402: NZCI → NZNE, Wed/Sat 10:00 NZCHT → 13:15 NZT (2.25h westbound)
  // -------------------------
  const chathamOutDays = [2, 5]; // Tue, Fri
  const chathamReturnDays = [3, 6]; // Wed, Sat

  for (let w = 0; w < WEEKS; w++) {
    for (const day of chathamOutDays) {
      const d = getWeeklyDate(today, day, w);
      schedules.push({
        flightNumber: "DF401",
        origin: "NZNE",
        destination: "NZCI",
        aircraft: "HondaJet Elite",
        capacity: 5,
        price: 1200,
        departureTime: setNZT(d, 8, 0),
        arrivalTime: setNZCHT(d, 10, 15),
        bookedSeats: 0,
        status: "scheduled",
      });
    }
    for (const day of chathamReturnDays) {
      const d = getWeeklyDate(today, day, w);
      schedules.push({
        flightNumber: "DF402",
        origin: "NZCI",
        destination: "NZNE",
        aircraft: "HondaJet Elite",
        capacity: 5,
        price: 1200,
        departureTime: setNZCHT(d, 10, 0),
        arrivalTime: setNZT(d, 13, 15),
        bookedSeats: 0,
        status: "scheduled",
      });
    }
  }

  // -------------------------
  // Route 5: Lake Tekapo (HondaJet Elite, 5 seats, NZD 800)
  // DF501: NZNE → NZTL, Monday 10:00 NZT → 12:30 NZT (2.5h southbound)
  // DF502: NZTL → NZNE, Tuesday 10:00 NZT → 12:00 NZT (2h northbound)
  // -------------------------
  for (let w = 0; w < WEEKS; w++) {
    const monday = getWeeklyDate(today, 1, w);
    const tuesday = getWeeklyDate(today, 2, w);

    schedules.push({
      flightNumber: "DF501",
      origin: "NZNE",
      destination: "NZTL",
      aircraft: "HondaJet Elite",
      capacity: 5,
      price: 800,
      departureTime: setNZT(monday, 10, 0),
      arrivalTime: setNZT(monday, 12, 30),
      bookedSeats: 0,
      status: "scheduled",
    });

    schedules.push({
      flightNumber: "DF502",
      origin: "NZTL",
      destination: "NZNE",
      aircraft: "HondaJet Elite",
      capacity: 5,
      price: 800,
      departureTime: setNZT(tuesday, 10, 0),
      arrivalTime: setNZT(tuesday, 12, 0),
      bookedSeats: 0,
      status: "scheduled",
    });
  }

  await Schedule.insertMany(schedules);
  console.log(`✅ Seed completed: ${schedules.length} flights inserted`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
