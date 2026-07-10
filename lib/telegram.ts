import "server-only";

interface TelegramBooking {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  state: string;
  eventType: string;
  service: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  guests: string;
  notes: string;
}

export async function sendBookingToTelegram(b: TelegramBooking): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn("[35mm] Telegram env vars missing — booking not forwarded.");
    return false;
  }

  const text = [
    "📸 <b>New Booking Request — 35mm</b>",
    "",
    `👤 <b>Name:</b> ${esc(b.fullName)}`,
    `📞 <b>Phone:</b> ${esc(b.phone)}`,
    `✉️ <b>Email:</b> ${esc(b.email)}`,
    `📍 <b>Location:</b> ${esc(b.location)} (${esc(b.state)})`,
    "",
    `🎉 <b>Event:</b> ${esc(b.eventType)}`,
    `🎞 <b>Service:</b> ${esc(b.service)}`,
    `📅 <b>Date:</b> ${esc(b.eventDate)}`,
    `⏰ <b>Time:</b> ${esc(b.eventTime)}`,
    `🏛 <b>Venue:</b> ${esc(b.venue)}`,
    `👥 <b>Guests:</b> ${esc(b.guests)}`,
    "",
    `📝 <b>Notes:</b> ${esc(b.notes || "—")}`,
  ].join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      cache: "no-store",
    });
    return res.ok;
  } catch (err) {
    console.error("[35mm] Telegram send failed:", err);
    return false;
  }
}

function esc(s: string) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
