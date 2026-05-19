export const AIRPORTS: Record<string, { name: string; city: string; timezone: string; country: string }> = {
  NZNE: { name: "Dairy Flat Airport", city: "Auckland", timezone: "Pacific/Auckland", country: "New Zealand" },
  YSSY: { name: "Sydney Airport", city: "Sydney", timezone: "Australia/Sydney", country: "Australia" },
  NZRO: { name: "Rotorua Airport", city: "Rotorua", timezone: "Pacific/Auckland", country: "New Zealand" },
  NZGB: { name: "Claris Airport", city: "Great Barrier Island", timezone: "Pacific/Auckland", country: "New Zealand" },
  NZCI: { name: "Tuuta Airport", city: "Chatham Islands", timezone: "Pacific/Chatham", country: "New Zealand" },
  NZTL: { name: "Lake Tekapo Airport", city: "Lake Tekapo", timezone: "Pacific/Auckland", country: "New Zealand" },
};

export function formatDateTime(date: Date | string, timezone: string): string {
  return new Intl.DateTimeFormat("en-NZ", {
    timeZone: timezone,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

export function formatTime(date: Date | string, timezone: string): string {
  return new Intl.DateTimeFormat("en-NZ", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

export function formatDate(date: Date | string, timezone: string): string {
  return new Intl.DateTimeFormat("en-NZ", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function getDurationMinutes(departure: Date | string, arrival: Date | string): number {
  return Math.round((new Date(arrival).getTime() - new Date(departure).getTime()) / 60000);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
