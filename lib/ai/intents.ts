export type Intent =
  | "book"
  | "history"
  | "estimate"
  | "services"
  | "greeting"
  | "cancel"
  | "help"
  | "freeform";

export function detectIntent(raw: string): Intent {
  const t = raw.toLowerCase().trim();

  if (/^(hi|hello|hey|namaste|namaskaram|vanakkam|good (morning|afternoon|evening))\b/.test(t))
    return "greeting";
  if (/(cancel|stop|never ?mind|exit|quit|start over|restart)/.test(t)) return "cancel";
  if (/(my|previous|old|past|show).*(booking|bookings|order)|booking history|look for your bookings/.test(t))
    return "history";
  if (/(estimate|quote|quotation|price|pricing|cost|budget|charge|package|how much)/.test(t))
    return "estimate";
  if (/(book|booking|reserve|schedule|hire|need (a )?photograph|want.*photograph|shoot next|photography (for|next))/.test(t))
    return "book";
  if (/(service|what do you (do|offer)|offerings)/.test(t)) return "services";
  if (/^(help|menu|options)\b/.test(t)) return "help";
  return "freeform";
}
