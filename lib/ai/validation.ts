export const isValidName = (v: string) =>
  /^[a-zA-Z][a-zA-Z .'-]{1,60}$/.test(v.trim()) && v.trim().length >= 3;

export const isValidPhone = (v: string) => {
  const digits = v.replace(/[^\d]/g, "");
  const local = digits.startsWith("91") && digits.length === 12 ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local);
};

export const normalizePhone = (v: string) => {
  const digits = v.replace(/[^\d]/g, "");
  const local = digits.startsWith("91") && digits.length === 12 ? digits.slice(2) : digits;
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
};

export const isValidEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function parseFutureDate(v: string): string | null {
  const t = v.trim();
  const now = new Date();
  let d: Date | null = null;

  const dmy = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (dmy) {
    const year = dmy[3].length === 2 ? 2000 + Number(dmy[3]) : Number(dmy[3]);
    d = new Date(year, Number(dmy[2]) - 1, Number(dmy[1]));
  } else {
    const parsed = new Date(t);
    if (!isNaN(parsed.getTime())) d = parsed;
  }
  if (!d || isNaN(d.getTime())) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (d < today) return null;
  return d.toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });
}

export const isValidTime = (v: string) =>
  /(\d{1,2})([:.]\d{2})?\s*(am|pm)?/i.test(v.trim()) && v.trim().length <= 30;

export const clean = (v: string) => v.trim().replace(/\s+/g, " ").slice(0, 300);
