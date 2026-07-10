import type { Booking, ChatMessage, EstimateInput } from "@/types";
import { detectIntent } from "./intents";
import { checkSouthIndia } from "./southIndia";
import { estimate, formatINR } from "./estimator";
import { loadBookings, saveBooking } from "./storage";
import {
  clean,
  isValidEmail,
  isValidName,
  isValidPhone,
  isValidTime,
  normalizePhone,
  parseFutureDate,
} from "./validation";

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

type Mode = "idle" | "booking" | "estimate";

interface BookingDraft extends Partial<Booking> {}

interface EstimateDraft extends Partial<EstimateInput> {}

export interface EngineState {
  mode: Mode;
  step: number;
  booking: BookingDraft;
  est: EstimateDraft;
}

export interface EngineReply {
  messages: Omit<ChatMessage, "id">[];
  state: EngineState;
  quickReplies?: string[];
}

export const initialEngineState: EngineState = {
  mode: "idle",
  step: 0,
  booking: {},
  est: {},
};

const MENU = ["Book a shoot", "Get your price estimate", "Look for your bookings"];

const YES = /^(y|yes|yeah|yep|sure|ok|okay|haan|avunu|required|need|include)/i;
const NO = /^(n|no|nope|nah|not|skip|none|without)/i;

/* ------------------------------------------------------------------ */
/* Booking flow definition                                              */
/* ------------------------------------------------------------------ */

interface Step {
  key: keyof Booking | "locationCheck";
  ask: string;
  validate: (v: string, draft: BookingDraft) => string | { error: string };
  quick?: string[];
}

const BOOKING_STEPS: Step[] = [
  {
    key: "fullName",
    ask: "Wonderful — let's plan your shoot. 🌸 First, may I know your full name?",
    validate: (v) =>
      isValidName(v) ? clean(v) : { error: "That doesn't look like a name. Please share your full name (letters only)." },
  },
  {
    key: "phone",
    ask: "Thank you! What's the best phone number to reach you on? (Indian mobile number)",
    validate: (v) =>
      isValidPhone(v)
        ? normalizePhone(v)
        : { error: "Hmm, that number doesn't look right. Please share a 10-digit Indian mobile number, e.g. 98765 43210." },
  },
  {
    key: "email",
    ask: "And your email address, for the gallery and quotation?",
    validate: (v) =>
      isValidEmail(v) ? clean(v).toLowerCase() : { error: "That email doesn't look valid — could you re-check it? e.g. name@example.com" },
  },
  {
    key: "locationCheck",
    ask: "Which city or town will the event be in? (We currently serve South India — Telangana, Andhra Pradesh, Karnataka, Tamil Nadu & Kerala.)",
    validate: (v) => clean(v),
  },
  {
    key: "eventType",
    ask: "Lovely! What's the occasion?",
    quick: ["Wedding", "Pre-Wedding", "Engagement", "Reception", "Haldi", "Mehendi", "Birthday", "Corporate Event"],
    validate: (v) => (v.trim().length >= 3 ? clean(v) : { error: "Please tell me the type of event — for example: Wedding, Birthday, Corporate event." }),
  },
  {
    key: "service",
    ask: "Which coverage would you like?",
    quick: ["Photography only", "Photo + Video", "Photo + Cinematic film", "Full coverage (photo, video, drone)"],
    validate: (v) => (v.trim().length >= 3 ? clean(v) : { error: "Please pick or describe the coverage you'd like." }),
  },
  {
    key: "eventDate",
    ask: "What date is the event? (e.g. 14/11/2026 or 14 Nov 2026)",
    validate: (v) => {
      const d = parseFutureDate(v);
      return d ?? { error: "I couldn't read that date, or it's in the past. Please share a future date like 14/11/2026." };
    },
  },
  {
    key: "eventTime",
    ask: "And what time does it begin?",
    quick: ["Morning", "Afternoon", "Evening", "Full day"],
    validate: (v) => (isValidTime(v) || /morning|afternoon|evening|night|full day/i.test(v) ? clean(v) : { error: "Please share a time — e.g. 10:30 AM, or simply Morning / Evening." }),
  },
  {
    key: "venue",
    ask: "Where is the venue? (Hall / hotel / home — name and area is perfect.)",
    validate: (v) => (v.trim().length >= 3 ? clean(v) : { error: "Please share the venue name or area." }),
  },
  {
    key: "guests",
    ask: "Roughly how many guests are you expecting?",
    quick: ["Under 100", "100–300", "300–600", "600+"],
    validate: (v) => (v.trim().length >= 1 ? clean(v) : { error: "A rough number is fine — e.g. 250." }),
  },
  {
    key: "notes",
    ask: "Almost done! Any special requirements or notes? (Drone, live streaming, specific rituals to cover… or just say 'no'.)",
    validate: (v) => (NO.test(v.trim()) ? "—" : clean(v)),
  },
];

/* ------------------------------------------------------------------ */
/* Estimator flow definition                                            */
/* ------------------------------------------------------------------ */

interface EstStep {
  key: keyof EstimateInput;
  ask: string;
  quick?: string[];
  parse: (v: string) => unknown | { error: string };
}

const num = (v: string) => {
  const m = v.match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
};

const EST_STEPS: EstStep[] = [
  {
    key: "eventType",
    ask: "Let's build your estimate. 💰 What type of event is it?",
    quick: ["Wedding", "Pre-Wedding", "Reception", "Birthday", "Corporate", "Fashion shoot"],
    parse: (v) => (v.trim().length >= 3 ? clean(v) : { error: "Please tell me the event type — e.g. Wedding, Birthday, Corporate." }),
  },
  {
    key: "durationHours",
    ask: "How many hours of coverage do you need?",
    quick: ["4 hours", "8 hours", "Full day (12 hrs)"],
    parse: (v) => {
      const n = num(v);
      if (v.toLowerCase().includes("full")) return 12;
      return n && n > 0 && n <= 48 ? n : { error: "Please give the duration in hours — e.g. 6." };
    },
  },
  {
    key: "location",
    ask: "Which city will the event be in?",
    parse: (v) => (v.trim().length >= 2 ? clean(v) : { error: "Please share the city — e.g. Hyderabad." }),
  },
  {
    key: "guests",
    ask: "Approximately how many guests?",
    quick: ["50", "150", "300", "600"],
    parse: (v) => {
      const n = num(v);
      return n && n > 0 ? n : { error: "A rough number helps — e.g. 200." };
    },
  },
  {
    key: "setting",
    ask: "Is the event indoor, outdoor, or both?",
    quick: ["Indoor", "Outdoor", "Both"],
    parse: (v) => {
      const t = v.toLowerCase();
      if (t.includes("both")) return "both";
      if (t.includes("out")) return "outdoor";
      if (t.includes("in")) return "indoor";
      return { error: "Please choose Indoor, Outdoor or Both." };
    },
  },
  { key: "drone", ask: "Would you like drone aerial coverage?", quick: ["Yes", "No"], parse: yesNo },
  { key: "cinematicVideo", ask: "A cinematic highlight film?", quick: ["Yes", "No"], parse: yesNo },
  { key: "traditionalVideo", ask: "Traditional full-length video?", quick: ["Yes", "No"], parse: yesNo },
  { key: "album", ask: "A premium printed album?", quick: ["Yes", "No"], parse: yesNo },
  {
    key: "photographers",
    ask: "How many photographers would you like on the day?",
    quick: ["1", "2", "3"],
    parse: (v) => {
      const n = num(v);
      return n && n >= 1 && n <= 10 ? n : { error: "Between 1 and 10 photographers, please." };
    },
  },
  {
    key: "videographers",
    ask: "And how many videographers? (0 if none)",
    quick: ["0", "1", "2"],
    parse: (v) => {
      const n = num(v);
      return n !== null && n >= 0 && n <= 10 ? n : { error: "Between 0 and 10 videographers, please." };
    },
  },
  { key: "liveStream", ask: "Live streaming for remote family?", quick: ["Yes", "No"], parse: yesNo },
  { key: "ledWall", ask: "LED wall coverage at the venue?", quick: ["Yes", "No"], parse: yesNo },
  { key: "extraEditing", ask: "Any advanced retouching or special editing requirements?", quick: ["Yes", "No"], parse: yesNo },
];

function yesNo(v: string): boolean | { error: string } {
  if (YES.test(v.trim())) return true;
  if (NO.test(v.trim())) return false;
  return { error: "A simple yes or no works here. 🙂" };
}

/* ------------------------------------------------------------------ */
/* Engine                                                               */
/* ------------------------------------------------------------------ */

export function welcome(): EngineReply {
  return {
    state: initialEngineState,
    messages: [
      {
        role: "assistant",
        content:
          "Namaste, and welcome to **35mm**. 📷 I'm your studio assistant — I can book a shoot, estimate your photography budget, or pull up your previous bookings. How can I help today?",
      },
    ],
    quickReplies: MENU,
  };
}

export async function handleMessage(
  text: string,
  state: EngineState
): Promise<EngineReply> {
  const t = text.trim();
  if (!t) return { messages: [], state };

  const intent = detectIntent(t);

  if (intent === "cancel" && state.mode !== "idle") {
    return {
      state: initialEngineState,
      messages: [{ role: "assistant", content: "No problem — I've cleared that. What would you like to do instead?" }],
      quickReplies: MENU,
    };
  }

  if (state.mode === "booking") return bookingStep(t, state);
  if (state.mode === "estimate") return estimateStep(t, state);

  switch (intent) {
    case "greeting":
      return {
        state,
        messages: [{ role: "assistant", content: "Namaste! 🙏 Lovely to have you here. Would you like to book a shoot, get a price estimate, or see your previous bookings?" }],
        quickReplies: MENU,
      };
    case "book": {
      const next: EngineState = { ...initialEngineState, mode: "booking", step: 0 };
      return { state: next, messages: [{ role: "assistant", content: BOOKING_STEPS[0].ask }] };
    }
    case "estimate": {
      const next: EngineState = { ...initialEngineState, mode: "estimate", step: 0 };
      return {
        state: next,
        messages: [{ role: "assistant", content: EST_STEPS[0].ask }],
        quickReplies: EST_STEPS[0].quick,
      };
    }
    case "history":
      return showHistory(state);
    case "services":
      return {
        state,
        messages: [{
          role: "assistant",
          content:
            "We photograph **weddings** (Hindu, Muslim & Christian), pre-weddings, engagements, receptions, haldi & mehendi, birthdays, naming ceremonies, housewarmings, corporate & college events, fashion, portraits, family functions and cultural festivals — everywhere in South India. Shall I start a booking or an estimate?",
        }],
        quickReplies: ["Book a shoot", "Get your price estimate"],
      };
    case "help":
      return {
        state,
        messages: [{ role: "assistant", content: "Here's what I can do for you:" }],
        quickReplies: MENU,
      };
    default:
      return freeform(t, state);
  }
}

/* ------------------------------------------------------------------ */

function bookingStep(t: string, state: EngineState): EngineReply {
  const step = BOOKING_STEPS[state.step];
  const result = step.validate(t, state.booking);

  if (typeof result === "object" && result !== null && "error" in result) {
    return { state, messages: [{ role: "assistant", content: result.error }], quickReplies: step.quick };
  }

  const value = result as string;
  const booking: BookingDraft = { ...state.booking };

  if (step.key === "locationCheck") {
    const loc = checkSouthIndia(value);
    if (!loc.supported) {
      return {
        state: initialEngineState,
        messages: [{
          role: "assistant",
          content:
            `I'm so sorry — **${loc.pretty}** is outside our current service area. 🙏 We photograph exclusively in **South India** for now: Telangana, Andhra Pradesh, Karnataka, Tamil Nadu and Kerala. If your celebration moves to any of these states, we'd be honoured to cover it!`,
        }],
        quickReplies: MENU,
      };
    }
    booking.location = loc.pretty;
    booking.state = loc.state;
  } else {
    (booking as Record<string, string>)[step.key] = value;
  }

  const nextIdx = state.step + 1;
  if (nextIdx < BOOKING_STEPS.length) {
    const nextStep = BOOKING_STEPS[nextIdx];
    return {
      state: { ...state, step: nextIdx, booking },
      messages: [{ role: "assistant", content: nextStep.ask }],
      quickReplies: nextStep.quick,
    };
  }

  // flow complete — hand off to submit (ChatInterface calls submitBooking)
  return {
    state: { ...state, step: nextIdx, booking, mode: "idle" },
    messages: [
      {
        role: "assistant",
        content: "Perfect, I have everything I need. Sending your request to the studio… 🎞",
        kind: "booking-card",
        payload: { ...booking, submit: true },
      },
    ],
  };
}

export async function submitBooking(draft: BookingDraft): Promise<EngineReply> {
  const booking: Booking = {
    id: `35MM-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    fullName: draft.fullName ?? "",
    phone: draft.phone ?? "",
    email: draft.email ?? "",
    location: draft.location ?? "",
    state: draft.state ?? "",
    eventType: draft.eventType ?? "",
    service: draft.service ?? "",
    eventDate: draft.eventDate ?? "",
    eventTime: draft.eventTime ?? "",
    venue: draft.venue ?? "",
    guests: draft.guests ?? "",
    notes: draft.notes ?? "",
  };

  let ok = false;
  try {
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking),
    });
    ok = res.ok;
  } catch {
    ok = false;
  }

  saveBooking(booking);

  const summary = bookingSummary(booking);
  const content = ok
    ? `✅ **Booking request submitted!**\n\n${summary}\n\nOur photographer has received your details on Telegram and will call you within a few hours to confirm availability and pricing. A copy is saved on this device — just ask me for *"my bookings"* anytime.`
    : `📥 **Booking request saved!**\n\n${summary}\n\nWe couldn't reach our notification service just now, but your booking is safely stored on this device. Please also reach us at **hello@35mm.studio** to confirm — we'd hate to miss your date.`;

  return {
    state: initialEngineState,
    messages: [{ role: "assistant", content }],
    quickReplies: ["Get your price estimate", "Look for your bookings"],
  };
}

function bookingSummary(b: Booking) {
  return [
    `**Reference:** ${b.id}`,
    `**Name:** ${b.fullName} · ${b.phone}`,
    `**Event:** ${b.eventType} — ${b.service}`,
    `**When:** ${b.eventDate}, ${b.eventTime}`,
    `**Where:** ${b.venue}, ${b.location}`,
    `**Guests:** ${b.guests}`,
  ].join("\n");
}

/* ------------------------------------------------------------------ */

function estimateStep(t: string, state: EngineState): EngineReply {
  const step = EST_STEPS[state.step];
  const parsed = step.parse(t);

  if (typeof parsed === "object" && parsed !== null && "error" in (parsed as object)) {
    return {
      state,
      messages: [{ role: "assistant", content: (parsed as { error: string }).error }],
      quickReplies: step.quick,
    };
  }

  const est: EstimateDraft = { ...state.est, [step.key]: parsed };
  const nextIdx = state.step + 1;

  if (nextIdx < EST_STEPS.length) {
    const nextStep = EST_STEPS[nextIdx];
    return {
      state: { ...state, step: nextIdx, est },
      messages: [{ role: "assistant", content: nextStep.ask }],
      quickReplies: nextStep.quick,
    };
  }

  const result = estimate(est as EstimateInput);
  const lines = result.lines
    .map((l) => `· ${l.label} — ${formatINR(l.amount)}`)
    .join("\n");

  return {
    state: initialEngineState,
    messages: [{
      role: "assistant",
      content:
        `Here's your estimate for the **${est.eventType}** in **${est.location}**:\n\n${lines}\n\n**Estimated range: ${formatINR(result.low)} – ${formatINR(result.high)}**\n\n⚠️ *This is an estimated quotation only. The final price will be confirmed after our photographer reviews your booking details.* Shall I book this for you?`,
      kind: "estimate-card",
    }],
    quickReplies: ["Book a shoot", "Back to menu"],
  };
}

/* ------------------------------------------------------------------ */

function showHistory(state: EngineState): EngineReply {
  const bookings = loadBookings();
  if (bookings.length === 0) {
    return {
      state,
      messages: [{
        role: "assistant",
        content: "I looked through this device and couldn't find any previous bookings yet. 🌱 Would you like to make your first one?",
      }],
      quickReplies: ["Book a shoot", "Get your price estimate"],
    };
  }
  const list = bookings
    .slice(0, 5)
    .map((b) => `🎞 **${b.eventType}** — ${b.eventDate}\n   ${b.venue}, ${b.location} · Ref ${b.id}`)
    .join("\n\n");
  return {
    state,
    messages: [{
      role: "assistant",
      content: `Here ${bookings.length === 1 ? "is your booking" : `are your ${bookings.length} bookings`} saved on this device:\n\n${list}\n\n(These live only in this browser — we never store them in the cloud.)`,
    }],
    quickReplies: ["Book a shoot", "Get your price estimate"],
  };
}

/* ------------------------------------------------------------------ */

async function freeform(t: string, state: EngineState): Promise<EngineReply> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: t }),
    });
    if (res.ok) {
      const data = (await res.json()) as { reply?: string };
      if (data.reply) {
        return { state, messages: [{ role: "assistant", content: data.reply }], quickReplies: MENU };
      }
    }
  } catch {
    /* fall through to local answer */
  }
  return {
    state,
    messages: [{
      role: "assistant",
      content:
        "I can help you best with bookings, price estimates and your booking history. For anything else — our studio is based in Hyderabad, serves all of South India, and delivers edited galleries within 3 weeks. What would you like to do?",
    }],
    quickReplies: MENU,
  };
}
