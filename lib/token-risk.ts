// Turns CoinGecko token facts into plain-words risk flags. Pure: tested in token-risk.test.ts.
// Flags describe the token, never tell anyone to buy or sell.
import type { TokenFacts } from "./coingecko.ts";

export type RiskLevel = "high" | "medium" | "low";
export type RiskFlag = { id: string; level: RiskLevel; text: string };
export type TokenRisk = { level: RiskLevel; flags: RiskFlag[]; good: string[] };

const HOUR = 3_600_000;

const usd = (x: number) =>
  x >= 1_000_000 ? `$${(x / 1_000_000).toFixed(1)}M` : x >= 1_000 ? `$${Math.round(x / 1_000)}k` : `$${Math.round(x)}`;

function age(ms: number): string {
  const h = ms / HOUR;
  if (h < 1) return `${Math.max(1, Math.round(ms / 60_000))} min`;
  if (h < 48) return `${Math.round(h)} hours`;
  return `${Math.round(h / 24)} days`;
}

export function tokenRisk(f: TokenFacts, now: number): TokenRisk {
  const flags: RiskFlag[] = [];
  const good: string[] = [];
  const add = (id: string, level: RiskLevel, text: string) => flags.push({ id, level, text });

  if (f.honeypot === "yes") add("honeypot", "high", "Flagged as a honeypot: you may not be able to sell");

  if (f.mintAuthority === true) add("mint", "high", "The creator can still mint more tokens");
  if (f.freezeAuthority === true) add("freeze", "high", "The creator can freeze your tokens");
  if (f.mintAuthority === false && f.freezeAuthority === false) good.push("Mint and freeze rights are revoked");

  if (f.liquidityUsd !== null) {
    if (f.liquidityUsd < 10_000) add("liquidity", "high", `Very thin pool: only ${usd(f.liquidityUsd)} of liquidity`);
    else if (f.liquidityUsd < 50_000) add("liquidity", "medium", `Small pool: ${usd(f.liquidityUsd)} of liquidity`);
    else good.push(`${usd(f.liquidityUsd)} of liquidity`);
  }

  if (f.poolCreatedAt) {
    const ms = now - Date.parse(f.poolCreatedAt);
    if (Number.isFinite(ms) && ms >= 0) {
      if (ms < HOUR) add("age", "high", `Pool is only ${age(ms)} old`);
      else if (ms < 24 * HOUR) add("age", "medium", `Pool is ${age(ms)} old`);
    }
  }

  if (f.launchpadDone === false) add("launchpad", "medium", "Still on its launchpad bonding curve");

  if (f.top10Pct !== null) {
    const p = Math.round(f.top10Pct);
    if (f.top10Pct >= 50) add("holders", "high", `Top 10 wallets hold ${p}% of the supply`);
    else if (f.top10Pct >= 30) add("holders", "medium", `Top 10 wallets hold ${p}% of the supply`);
    else good.push(`Top 10 wallets hold ${p}%`);
  }

  if (f.devPct !== null && f.devPct >= 10) add("dev", "medium", `The creator still holds ${Math.round(f.devPct)}%`);

  if (f.gtScore !== null) {
    const s = Math.round(f.gtScore);
    if (f.gtScore < 30) add("score", "high", `Low GeckoTerminal trust score: ${s}/100`);
    else if (f.gtScore < 50) add("score", "medium", `Weak GeckoTerminal trust score: ${s}/100`);
    else if (f.gtScore >= 70) good.push(`GeckoTerminal trust score ${s}/100`);
  }

  if (f.change1hPct !== null && f.change1hPct >= 100) {
    add("pump", "medium", `Up ${Math.round(f.change1hPct)}% in the last hour: you'd be buying a spike`);
  }
  if (f.buys1h !== null && f.sells1h !== null && f.sells1h >= 20 && f.sells1h > f.buys1h * 1.5) {
    add("exits", "medium", `More sellers than buyers this hour (${f.sells1h} sells vs ${f.buys1h} buys)`);
  }

  const order = { high: 0, medium: 1, low: 2 } as const;
  flags.sort((a, b) => order[a.level] - order[b.level]);
  const highs = flags.filter((x) => x.level === "high").length;
  const mediums = flags.filter((x) => x.level === "medium").length;
  const level: RiskLevel = highs > 0 || mediums >= 3 ? "high" : mediums > 0 ? "medium" : "low";
  return { level, flags, good };
}
