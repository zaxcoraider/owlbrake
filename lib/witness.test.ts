// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isSignature,
  parseCluster,
  parsePledgeMemo,
  witnessMemo,
  witnessReference,
} from "./witness.ts";

const SIG =
  "5".repeat(30) + "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ123456789";

test("pledge notes parse; anything else is refused", () => {
  const p = parsePledgeMemo(
    "owlbrake:pledge:v1:no-revenge:7d:1796885200:tz+330",
  );
  assert.ok(p);
  assert.equal(p.title, "No revenge buys");
  assert.equal(p.days, 7);
  assert.equal(p.end - p.start, 7 * 86_400_000);
  assert.equal(parsePledgeMemo("owlbrake:result:v1:abc:kept"), null);
  assert.equal(parsePledgeMemo("hello"), null);
});

test("witness reference is fixed per pledge and differs between pledges", () => {
  assert.equal(
    witnessReference(SIG).toBase58(),
    witnessReference(SIG).toBase58(),
  );
  assert.notEqual(
    witnessReference(SIG).toBase58(),
    witnessReference(SIG.replace("5", "6")).toBase58(),
  );
  assert.equal(witnessMemo(SIG), `owlbrake:witness:v1:${SIG.slice(0, 16)}`);
});

test("only devnet and mainnet; signatures are checked", () => {
  assert.equal(parseCluster(null), "devnet");
  assert.equal(parseCluster("solana:mainnet"), "mainnet");
  assert.equal(parseCluster("testnet"), null);
  assert.equal(isSignature(SIG), true);
  assert.equal(isSignature("not-a-sig"), false);
});
