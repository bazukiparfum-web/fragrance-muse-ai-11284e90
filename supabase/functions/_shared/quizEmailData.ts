// Quiz results are written by the visitor's browser, so anything taken from them
// for an email is reduced to short plain words: no links, markup or long text can
// ride along in a Bazuki-branded message.

const cleanText = (value: unknown, max: number): string | null => {
  if (typeof value !== "string") return null;
  const cleaned = value
    .replace(/[^\p{L}\p{N} '&-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
  return cleaned || null;
};

const cleanNotes = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 6)
    // deno-lint-ignore no-explicit-any
    .map((n: any) => cleanText(typeof n === "string" ? n : n?.name ?? n?.note, 40))
    .filter((n): n is string => n !== null);
};

const cleanPercent = (value: unknown): number | undefined => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : undefined;
};

export interface SafeFormulaResult {
  rank: number;
  fragrance_name: string | null;
  match_percentage?: number;
  top_notes: string[];
  heart_notes: string[];
  base_notes: string[];
}

export function safeFormulaResults(raw: unknown): SafeFormulaResult[] {
  if (!Array.isArray(raw)) return [];
  // deno-lint-ignore no-explicit-any
  return raw.slice(0, 3).map((r: any, i) => ({
    rank: i + 1,
    fragrance_name: cleanText(r?.fragrance_name ?? r?.name, 60),
    match_percentage: cleanPercent(r?.match_percentage ?? r?.matchScore),
    top_notes: cleanNotes(r?.top_notes ?? r?.formula?.top),
    heart_notes: cleanNotes(r?.heart_notes ?? r?.formula?.heart),
    base_notes: cleanNotes(r?.base_notes ?? r?.formula?.base),
  }));
}

export const safeWord = (value: unknown): string | null => cleanText(value, 40);

// The address on a quiz session was typed by a visitor. Only one plain address
// may be used as a recipient: no lists, display names or header tricks.
export function safeRecipient(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 255) return null;
  return /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email) ? email : null;
}

// A quiz email may only go to an address its owner confirmed with the one-time
// code. An address that was merely typed in is never used as a recipient.
export function verifiedRecipient(
  session: { email?: unknown; email_verified_at?: unknown } | null | undefined,
): string | null {
  if (!session?.email_verified_at) return null;
  return safeRecipient(session.email);
}
