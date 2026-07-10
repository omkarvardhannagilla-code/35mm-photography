import { NextRequest, NextResponse } from "next/server";
import { sendBookingToTelegram } from "@/lib/telegram";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const REQUIRED = [
  "fullName", "phone", "email", "location", "state",
  "eventType", "service", "eventDate", "eventTime", "venue", "guests",
] as const;

const SOUTH = ["Telangana", "Andhra Pradesh", "Karnataka", "Tamil Nadu", "Kerala"];

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  if (!rateLimit(`booking:${ip}`, 5, 60_000)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const b: Record<string, string> = {};
  for (const key of [...REQUIRED, "notes"]) {
    const raw = body[key];
    if (typeof raw !== "string") {
      if (key === "notes") { b.notes = "—"; continue; }
      return NextResponse.json({ ok: false, error: `Missing field: ${key}` }, { status: 400 });
    }
    const v = raw.trim().replace(/\s+/g, " ").slice(0, 400);
    if (!v && key !== "notes") {
      return NextResponse.json({ ok: false, error: `Missing field: ${key}` }, { status: 400 });
    }
    b[key] = v || "—";
  }

  if (!SOUTH.includes(b.state)) {
    return NextResponse.json(
      { ok: false, error: "Bookings are currently available only in South India." },
      { status: 422 }
    );
  }
  if (!/^\+91 \d{5} \d{5}$/.test(b.phone) && !/^[6-9]\d{9}$/.test(b.phone.replace(/\D/g, "").slice(-10))) {
    return NextResponse.json({ ok: false, error: "Invalid phone number." }, { status: 422 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email)) {
    return NextResponse.json({ ok: false, error: "Invalid email address." }, { status: 422 });
  }

  const sent = await sendBookingToTelegram({
    fullName: b.fullName, phone: b.phone, email: b.email,
    location: b.location, state: b.state, eventType: b.eventType,
    service: b.service, eventDate: b.eventDate, eventTime: b.eventTime,
    venue: b.venue, guests: b.guests, notes: b.notes,
  });

  if (!sent) {
    return NextResponse.json(
      { ok: false, error: "Notification service unavailable." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
