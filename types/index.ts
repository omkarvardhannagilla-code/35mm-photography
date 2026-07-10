export interface Booking {
  id: string;
  createdAt: string;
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

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  kind?: "text" | "booking-card" | "estimate-card";
  payload?: unknown;
}

export interface EstimateInput {
  eventType: string;
  durationHours: number;
  location: string;
  guests: number;
  setting: "indoor" | "outdoor" | "both";
  drone: boolean;
  cinematicVideo: boolean;
  traditionalVideo: boolean;
  album: boolean;
  photographers: number;
  videographers: number;
  liveStream: boolean;
  ledWall: boolean;
  extraEditing: boolean;
}

export interface EstimateResult {
  low: number;
  high: number;
  lines: { label: string; amount: number }[];
}
