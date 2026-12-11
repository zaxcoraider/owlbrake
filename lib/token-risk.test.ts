// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { tokenRisk } from "./token-risk.ts";
import type { TokenFacts } from "./coingecko.ts";

const NOW = Date.parse("2026-12-11T12:00:00Z");

const safe: TokenFacts = {
  address: "Mint111",
  name: "Safe",
  symbol: "SAFE",
  imageUrl: null,
  priceUsd: 1,
  liquidityUsd: 2_000_000,
  volume24hUsd: 500_000,
  fdvUsd: 10_000_000,
  gtScore: 80,
  gtVerified: true,
  honeypot: "unknown",
  mintAuthority: false,
  freezeAuthority: false,
  holders: 10_000,
  top10Pct: 20,
  devPct: 0,
  launchpadDone: true,
  poolCreatedAt: "2026-10-01T00:00:00Z",
  change1hPct: 2,
  change24hPct: 5,
  buys1h: 100,
  sells1h: 90,
};

test("established token: low risk, good points listed", () => {
  const r = tokenRisk(safe, NOW);
  assert.equal(r.level, "low");
  assert.equal(r.flags.length, 0);
  assert.ok(r.good.some((g) => g.includes("revoked")));
});

test("honeypot or mint rights make it high risk", () => {
  assert.equal(tokenRisk({ ...safe, honeypot: "yes" }, NOW).level, "high");
  const r = tokenRisk({ ...safe, mintAuthority: true }, NOW);
  assert.equal(r.level, "high");
  assert.equal(r.flags[0].id, "mint");
});

test("fresh thin pool: high flags come first", () => {
  const r = tokenRisk(
    { ...safe, liquidityUsd: 8_000, poolCreatedAt: "2026-12-11T11:30:00Z", change1hPct: 250 },
    NOW,
  );
  assert.equal(r.level, "high");
  assert.deepEqual(
    r.flags.map((f) => f.id),
    ["liquidity", "age", "pump"],
  );
  assert.match(r.flags[1].text, /30 min/);
});

test("a few medium signs = medium, three = high", () => {
  assert.equal(tokenRisk({ ...safe, liquidityUsd: 30_000 }, NOW).level, "medium");
  const r = tokenRisk(
    { ...safe, liquidityUsd: 30_000, top10Pct: 35, poolCreatedAt: "2026-12-11T02:00:00Z" },
    NOW,
  );
  assert.equal(r.level, "high");
});

test("unknown data is skipped, not guessed", () => {
  const r = tokenRisk(
    { ...safe, mintAuthority: null, freezeAuthority: null, top10Pct: null, gtScore: null, liquidityUsd: null },
    NOW,
  );
  assert.equal(r.level, "low");
  assert.equal(r.flags.length, 0);
  assert.ok(!r.good.some((g) => g.includes("revoked")));
});

test("a middling trust score is neither flagged nor praised", () => {
  const r = tokenRisk({ ...safe, gtScore: 55 }, NOW);
  assert.equal(r.flags.length, 0);
  assert.ok(!r.good.some((g) => g.includes("trust score")));
});
