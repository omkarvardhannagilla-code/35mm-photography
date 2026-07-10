import type { Booking } from "@/types";

const KEY = "35mm.bookings.v1";

export function loadBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch {
    return [];
  }
}

export function saveBooking(b: Booking) {
  if (typeof window === "undefined") return;
  try {
    const all = [b, ...loadBookings()].slice(0, 50);
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage blocked — booking was still sent to the studio */
  }
}
