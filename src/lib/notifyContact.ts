export type ParsedContact =
  | { ok: true; phone: string; email: null }
  | { ok: true; phone: null; email: string }
  | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Accepts an email address or an Indian mobile number (stored as +91XXXXXXXXXX). */
export function parseContact(raw: string): ParsedContact {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Enter your WhatsApp number or email." };
  if (value.includes("@")) {
    if (value.length > 255 || !EMAIL.test(value)) return { ok: false, error: "Enter a valid email address, like name@example.com." };
    return { ok: true, phone: null, email: value.toLowerCase() };
  }
  if (/[^\d+\s\-()]/.test(value)) return { ok: false, error: "Enter a 10-digit WhatsApp number or an email address." };
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return { ok: false, error: "Enter a valid 10-digit Indian mobile number." };
  return { ok: true, phone: `+91${digits}`, email: null };
}
