const SOUTH_STATES = [
  "telangana",
  "andhra pradesh",
  "andhra",
  "karnataka",
  "tamil nadu",
  "tamilnadu",
  "kerala",
];

const CITY_TO_STATE: Record<string, string> = {
  hyderabad: "Telangana", secunderabad: "Telangana", warangal: "Telangana",
  karimnagar: "Telangana", nizamabad: "Telangana", khammam: "Telangana",
  chevella: "Telangana",
  vijayawada: "Andhra Pradesh", visakhapatnam: "Andhra Pradesh", vizag: "Andhra Pradesh",
  guntur: "Andhra Pradesh", tirupati: "Andhra Pradesh", nellore: "Andhra Pradesh",
  rajahmundry: "Andhra Pradesh", kakinada: "Andhra Pradesh", kurnool: "Andhra Pradesh",
  bengaluru: "Karnataka", bangalore: "Karnataka", mysuru: "Karnataka", mysore: "Karnataka",
  mangaluru: "Karnataka", mangalore: "Karnataka", hubli: "Karnataka", hubballi: "Karnataka",
  belagavi: "Karnataka", belgaum: "Karnataka",
  chennai: "Tamil Nadu", coimbatore: "Tamil Nadu", madurai: "Tamil Nadu",
  tiruchirappalli: "Tamil Nadu", trichy: "Tamil Nadu", salem: "Tamil Nadu",
  vellore: "Tamil Nadu", pondicherry: "Tamil Nadu", puducherry: "Tamil Nadu",
  kochi: "Kerala", cochin: "Kerala", thiruvananthapuram: "Kerala", trivandrum: "Kerala",
  kozhikode: "Kerala", calicut: "Kerala", thrissur: "Kerala", kannur: "Kerala",
  kottayam: "Kerala", alappuzha: "Kerala", munnar: "Kerala",
};

export interface LocationCheck {
  supported: boolean;
  state?: string;
  pretty: string;
}

export function checkSouthIndia(raw: string): LocationCheck {
  const input = raw.toLowerCase().trim();
  for (const s of SOUTH_STATES) {
    if (input.includes(s)) {
      const state = s.startsWith("andhra")
        ? "Andhra Pradesh"
        : s.replace("tamilnadu", "tamil nadu").replace(/\b\w/g, (c) => c.toUpperCase());
      return { supported: true, state, pretty: titleCase(raw) };
    }
  }
  for (const [city, state] of Object.entries(CITY_TO_STATE)) {
    if (input.includes(city)) {
      return { supported: true, state, pretty: titleCase(raw) };
    }
  }
  return { supported: false, pretty: titleCase(raw) };
}

function titleCase(s: string) {
  return s.trim().replace(/\s+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
