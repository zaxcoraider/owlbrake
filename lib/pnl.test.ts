// Run: npm test   (uses Node's built-in test runner with type stripping)
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeWalletPnl, type RawTrade } from "./pnl.ts";

const SOL = "So11111111111111111111111111111111111111112";
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const BONK = "BonkMint1111111111111111111111111111111111";
const WIF = "WifMint11111111111111111111111111111111111";

let n = 0;
function trade(p: Partial<RawTrade> & Pick<RawTrade, "gaveMint" | "gotMint">): RawTrade {
  n++;
  return {
    txHash: `tx${n}`,
    time: new Date(Date.UTC(2026, 11, 1, 0, n)).toISOString(), // one minute apart
    gaveAmount: 1,
    gavePriceUsd: 1,
    gotAmount: 1,
    gotPriceUsd: 1,
    volumeUsd: 0,
    ...p,
  };
}

test("buy then full sell at a profit", () => {
  const { trades, summary } = computeWalletPnl([
    trade({ gaveMint: SOL, gaveAmount: 1, gavePriceUsd: 100, gotMint: BONK, gotAmount: 1000, gotPriceUsd: 0.1 }),
    trade({ gaveMint: BONK, gaveAmount: 1000, gavePriceUsd: 0.15, gotMint: SOL, gotAmount: 1.5, gotPriceUsd: 100 }),
  ]);
  assert.equal(trades[0].action, "buy");
  assert.equal(trades[1].action, "sell");
  assert.equal(trades[1].pnlUsd, 50); // got $150, paid $100
  assert.equal(trades[1].holdSeconds, 60);
  assert.equal(summary.realisedPnlUsd, 50);
  assert.equal(summary.wins, 1);
});

test("two buys then half sell uses average cost", () => {
  const { trades } = computeWalletPnl([
    trade({ gaveMint: USDC, gaveAmount: 100, gotMint: BONK, gotAmount: 100 }), // $1 each
    trade({ gaveMint: USDC, gaveAmount: 300, gotMint: BONK, gotAmount: 100 }), // $3 each → avg $2
    trade({ gaveMint: BONK, gaveAmount: 100, gotMint: USDC, gotAmount: 150 }), // sell half for $150
  ]);
  assert.equal(trades[2].pnlUsd, 150 - 200);
});

test("sell of a token bought before the window has unknown PnL", () => {
  const { trades, summary } = computeWalletPnl([
    trade({ gaveMint: BONK, gaveAmount: 500, gotMint: SOL, gotAmount: 1, gotPriceUsd: 100 }),
  ]);
  assert.equal(trades[0].pnlUsd, null);
  assert.equal(summary.sellsUnknownCost, 1);
  assert.equal(summary.sellsWithPnl, 0);
});

test("selling more than we saw bought is unknown, never guessed", () => {
  const { trades } = computeWalletPnl([
    trade({ gaveMint: USDC, gaveAmount: 10, gotMint: BONK, gotAmount: 10 }),
    trade({ gaveMint: BONK, gaveAmount: 50, gotMint: USDC, gotAmount: 60 }),
  ]);
  assert.equal(trades[1].pnlUsd, null);
});

test("token-to-token swap sells one and buys the other", () => {
  const { trades } = computeWalletPnl([
    trade({ gaveMint: USDC, gaveAmount: 100, gotMint: BONK, gotAmount: 100 }),
    trade({ gaveMint: BONK, gaveAmount: 100, gavePriceUsd: 0.5, gotMint: WIF, gotAmount: 10, gotPriceUsd: 5 }),
    trade({ gaveMint: WIF, gaveAmount: 10, gotMint: USDC, gotAmount: 80 }),
  ]);
  assert.equal(trades[1].action, "swap");
  assert.equal(trades[1].pnlUsd, 50 - 100); // BONK sold for $50 worth of WIF
  assert.equal(trades[2].pnlUsd, 80 - 50); // WIF cost $50 (the BONK given), sold for $80
});

test("SOL to USDC is a convert, not a trade with PnL", () => {
  const { trades, summary } = computeWalletPnl([
    trade({ gaveMint: SOL, gaveAmount: 1, gavePriceUsd: 100, gotMint: USDC, gotAmount: 100 }),
  ]);
  assert.equal(trades[0].action, "convert");
  assert.equal(summary.buys, 0);
  assert.equal(summary.sells, 0);
});

test("trades arriving newest-first are processed oldest-first", () => {
  const buy = trade({ gaveMint: USDC, gaveAmount: 10, gotMint: BONK, gotAmount: 10 });
  const sell = trade({ gaveMint: BONK, gaveAmount: 10, gotMint: USDC, gotAmount: 4 });
  const { trades } = computeWalletPnl([sell, buy]); // CoinGecko returns newest first
  assert.equal(trades[1].pnlUsd, -6);
});
