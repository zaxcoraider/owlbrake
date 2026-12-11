import type { NextRequest } from "next/server";
import { getTokenFacts } from "@/lib/coingecko";
import { tokenRisk } from "@/lib/token-risk";
import { isSolanaAddress, rateLimited } from "@/lib/guard";

// GET /api/token-check?address=<token mint or pool address>
// "Check before you buy": a token's safety and market facts from CoinGecko, as plain-words risk flags.
// The app adds the user's own state (tilt, hour, track record) on the phone.
export async function GET(request: NextRequest) {
  if (rateLimited(request)) {
    return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }
  const address = request.nextUrl.searchParams.get("address")?.trim() ?? "";
  if (!isSolanaAddress(address)) {
    return Response.json({ error: "That is not a valid Solana token address." }, { status: 400 });
  }
  try {
    const token = await getTokenFacts(address);
    if (!token) {
      return Response.json(
        { error: "CoinGecko has no trading pool for this token yet. Brand-new tokens can take a few minutes." },
        { status: 404 },
      );
    }
    return Response.json({
      token,
      risk: tokenRisk(token, Date.now()),
      checkedAt: new Date().toISOString(),
      source: "Data by CoinGecko API",
    });
  } catch (err) {
    console.error("token-check failed", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Couldn't check this token with CoinGecko right now. Try again shortly." },
      { status: 502 },
    );
  }
}
