import type { NextRequest } from "next/server";
import { getTokenMarkets, getWalletTrades } from "@/lib/coingecko";
import { computeWalletPnl } from "@/lib/pnl";
import { DEFAULT_TRADE_DAYS, MAX_TOKEN_LOOKUPS, MAX_TRADE_DAYS } from "@/config/thresholds";
import { isSolanaAddress, rateLimited } from "@/lib/guard";

// GET /api/trades?wallet=<address>&days=90
// A wallet's swaps with profit/loss per sell, plus names/prices of the tokens involved.
// Public data only: a wallet address in, numbers out. The CoinGecko key stays here.
export async function GET(request: NextRequest) {
  if (rateLimited(request)) {
    return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  const wallet = request.nextUrl.searchParams.get("wallet")?.trim() ?? "";
  if (!isSolanaAddress(wallet)) {
    return Response.json({ error: "That is not a valid Solana wallet address." }, { status: 400 });
  }

  const daysParam = Number(request.nextUrl.searchParams.get("days") ?? DEFAULT_TRADE_DAYS);
  const days = Number.isFinite(daysParam)
    ? Math.min(MAX_TRADE_DAYS, Math.max(1, Math.round(daysParam)))
    : DEFAULT_TRADE_DAYS;

  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);

  try {
    const { trades: raw, capped, coveredFromMs } = await getWalletTrades(wallet, from.getTime(), to.getTime());
    const { trades, summary } = computeWalletPnl(raw);

    // Look up names/prices for the most-traded tokens.
    const counts = new Map<string, number>();
    for (const t of trades) {
      for (const m of [t.boughtMint, t.soldMint]) if (m) counts.set(m, (counts.get(m) ?? 0) + 1);
    }
    const mints = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_TOKEN_LOOKUPS)
      .map(([m]) => m);
    const markets = mints.length ? await getTokenMarkets(mints) : new Map();

    return Response.json({
      wallet,
      window: { from: from.toISOString(), to: to.toISOString(), days },
      capped, // true = more trades exist than we fetched
      coveredFrom: new Date(coveredFromMs).toISOString(), // trades are complete from here on
      summary,
      trades, // oldest first
      tokens: Object.fromEntries(markets),
      source: "Data by CoinGecko API",
    });
  } catch (err) {
    console.error("trades failed", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Couldn't load trades from CoinGecko right now. Try again shortly." },
      { status: 502 },
    );
  }
}
