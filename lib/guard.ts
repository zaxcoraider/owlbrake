import type { NextRequest } from "next/server";

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** Cheap format check for a Solana address (base58, 32–44 chars). */
export function isSolanaAddress(s: string): boolean {
  return BASE58.test(s);
}

// Best-effort per-IP limit. On serverless each instance has its own memory,
// so this only stops bursts, not a determined abuser. Good enough to protect credits.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, { start: number; count: number }>();

export function rateLimited(request: NextRequest): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  h.count++;
  return h.count > MAX_PER_WINDOW;
}
