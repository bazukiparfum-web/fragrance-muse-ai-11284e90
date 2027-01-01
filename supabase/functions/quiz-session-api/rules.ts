// Rules for confirming the email address on a quiz session with a one-time code.
// No Deno or npm imports, so Vitest can test them.

export const CODE_TTL_MS = 15 * 60 * 1000;
export const MAX_CODE_ATTEMPTS = 5;

export type CodeVerdict = "ok" | "none" | "expired" | "locked" | "wrong";

export interface StoredCode {
  email_code_hash?: string | null;
  email_code_expires_at?: string | null;
  email_code_attempts?: number | null;
  pending_email?: string | null;
}

export function hasLiveCodeForSession(
  rows: Array<{ id: string }> | null,
  sessionId: string,
): boolean {
  return rows?.some((row) => row.id === sessionId) ?? false;
}

export function checkCode(stored: StoredCode | null | undefined, candidateHash: string, now: Date): CodeVerdict {
  if (!stored?.email_code_hash || !stored.pending_email || !stored.email_code_expires_at) return "none";
  if (new Date(stored.email_code_expires_at).getTime() <= now.getTime()) return "expired";
  if ((stored.email_code_attempts ?? 0) >= MAX_CODE_ATTEMPTS) return "locked";
  return stored.email_code_hash === candidateHash ? "ok" : "wrong";
}

// Fields that must never be returned to the browser.
export const PRIVATE_SESSION_FIELDS = [
  "email_code_hash", "email_code_expires_at", "email_code_attempts", "pending_email",
] as const;
