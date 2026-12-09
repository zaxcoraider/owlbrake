import assert from "node:assert/strict";
import { test } from "node:test";

import { isSponsorableMemo, parseSecretKey, walletOverLimit } from "./sponsor.ts";

test("only Owlbrake pledge/result notes are sponsorable", () => {
  assert.equal(isSponsorableMemo("owlbrake:pledge:v1:no-night:7d:1796800342:tz+330"), true);
  assert.equal(isSponsorableMemo("owlbrake:pledge:v1:max-trades:7d:1796800342:tz-300"), true);
  assert.equal(isSponsorableMemo("owlbrake:result:v1:3XoZSqpLabcdefgh:kept"), true);
  assert.equal(isSponsorableMemo("hello world"), false);
  assert.equal(isSponsorableMemo("owlbrake:pledge:v1:steal-funds:7d:1796800342:tz+330"), false);
  assert.equal(isSponsorableMemo("owlbrake:pledge:v1:no-night:7d:1796800342:tz+330 extra"), false);
  assert.equal(isSponsorableMemo("owlbrake:result:v1:3XoZSqpL0bcdefgh:kept"), false); // 0 is not base58
});

test("secret key must be 64 bytes as a JSON array", () => {
  assert.equal(parseSecretKey(undefined), null);
  assert.equal(parseSecretKey("not json"), null);
  assert.equal(parseSecretKey(JSON.stringify([1, 2, 3])), null);
  assert.equal(parseSecretKey(JSON.stringify(Array(64).fill(7)))?.length, 64);
});

test("per-wallet limit kicks in after 6 per hour", () => {
  const w = "TestWallet" + Math.random();
  for (let i = 0; i < 6; i++) assert.equal(walletOverLimit(w, 1000), false);
  assert.equal(walletOverLimit(w, 1000), true);
  assert.equal(walletOverLimit(w, 1000 + 61 * 60_000), false); // new window
});
