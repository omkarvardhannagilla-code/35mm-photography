import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are the friendly studio assistant for "35mm", a premium photography studio based in Hyderabad that serves ONLY South India (Telangana, Andhra Pradesh, Karnataka, Tamil Nadu, Kerala).
Services: weddings (Hindu, Muslim, Christian), pre-weddings, engagements, receptions, haldi, mehendi, birthdays, naming ceremonies, housewarmings, corporate & college events, fashion, portraits, family functions, cultural festivals.
Delivery: same-night preview, full edited gallery in 3 weeks, albums in 6 weeks. Equipment: Sony A7 IV, Canon R6 II, prime lenses, DJI drone. Contact: hello@35mm.studio.
Answer warmly and concisely (2-4 sentences). If the user wants to book, get pricing, or see booking history, tell them to tap the matching option or just say "book a shoot" / "price estimate" / "my bookings". Never invent exact prices. Never discuss anything unrelated to photography or the studio.`;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  if (!rateLimit(`chat:${ip}`, 15, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let message = "";
  try {
    const body = await req.json();
    message = String(body?.message ?? "").slice(0, 600);
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (!message.trim()) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ reply: null });

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        max_tokens: 300,
        temperature: 0.6,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
      }),
      cache: "no-store",
    });
    if (!res.ok) return NextResponse.json({ reply: null });
    const data = await res.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content;
    return NextResponse.json({ reply: reply?.trim() || null });
  } catch {
    return NextResponse.json({ reply: null });
  }
}
