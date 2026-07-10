import type { EstimateInput, EstimateResult } from "@/types";

const BASE: Record<string, number> = {
  wedding: 45000,
  engagement: 25000,
  reception: 30000,
  "pre-wedding": 20000,
  haldi: 15000,
  mehendi: 15000,
  birthday: 12000,
  "naming ceremony": 12000,
  housewarming: 12000,
  corporate: 25000,
  college: 20000,
  fashion: 18000,
  portrait: 8000,
  festival: 18000,
  family: 12000,
  other: 15000,
};

export function baseKeyFor(eventType: string): string {
  const t = eventType.toLowerCase();
  for (const key of Object.keys(BASE)) if (t.includes(key)) return key;
  if (t.includes("marriage") || t.includes("muhurtham")) return "wedding";
  return "other";
}

export function estimate(input: EstimateInput): EstimateResult {
  const lines: { label: string; amount: number }[] = [];
  const key = baseKeyFor(input.eventType);
  let total = BASE[key];
  lines.push({ label: `Base coverage — ${prettify(key)}`, amount: total });

  if (input.durationHours > 4) {
    const extra = Math.ceil(input.durationHours - 4) * 3000;
    lines.push({ label: `Extended coverage (${input.durationHours} hrs)`, amount: extra });
    total += extra;
  }
  if (input.guests > 300) {
    lines.push({ label: "Large gathering coverage (300+ guests)", amount: 8000 });
    total += 8000;
  } else if (input.guests > 150) {
    lines.push({ label: "Mid-size gathering coverage", amount: 4000 });
    total += 4000;
  }
  if (input.setting === "both") {
    lines.push({ label: "Indoor + outdoor lighting setup", amount: 3000 });
    total += 3000;
  }
  if (input.drone) { lines.push({ label: "Drone aerial coverage", amount: 12000 }); total += 12000; }
  if (input.cinematicVideo) { lines.push({ label: "Cinematic film (highlight edit)", amount: 25000 }); total += 25000; }
  if (input.traditionalVideo) { lines.push({ label: "Traditional full-length video", amount: 15000 }); total += 15000; }
  if (input.album) { lines.push({ label: "Premium printed album", amount: 12000 }); total += 12000; }

  const extraPhotogs = Math.max(0, input.photographers - 1);
  if (extraPhotogs > 0) {
    const amt = extraPhotogs * 8000;
    lines.push({ label: `Additional photographers × ${extraPhotogs}`, amount: amt });
    total += amt;
  }
  if (input.videographers > 0) {
    const amt = input.videographers * 10000;
    lines.push({ label: `Videographers × ${input.videographers}`, amount: amt });
    total += amt;
  }
  if (input.liveStream) { lines.push({ label: "Live streaming setup", amount: 15000 }); total += 15000; }
  if (input.ledWall) { lines.push({ label: "LED wall coverage", amount: 20000 }); total += 20000; }
  if (input.extraEditing) { lines.push({ label: "Advanced retouching & grading", amount: 8000 }); total += 8000; }

  return {
    low: Math.round((total * 0.9) / 500) * 500,
    high: Math.round((total * 1.15) / 500) * 500,
    lines,
  };
}

export const formatINR = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

function prettify(k: string) {
  return k.replace(/\b\w/g, (c) => c.toUpperCase());
}
