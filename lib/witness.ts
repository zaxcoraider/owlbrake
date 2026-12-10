import { createHash } from "node:crypto";
import { PublicKey } from "@solana/web3.js";

// Pledge witnesses. A friend opens a Blink (Solana Action) and signs one transaction that says
// "I witness this pledge". It carries a reference key derived from the pledge's signature, so the
// app can find every witness of one pledge with a single getSignaturesForAddress call.

export const MEMO_PROGRAM = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
);

export type WitnessCluster = "devnet" | "mainnet";

export const RPC: Record<WitnessCluster, string> = {
  devnet: process.env.SPONSOR_RPC_URL ?? "https://api.devnet.solana.com",
  mainnet: process.env.MAINNET_RPC_URL ?? "https://api.mainnet-beta.solana.com",
};

/** CAIP-2 ids that Blink clients use to pick the network. */
export const BLOCKCHAIN_ID: Record<WitnessCluster, string> = {
  devnet: "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1",
  mainnet: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
};

export function parseCluster(raw: string | null): WitnessCluster | null {
  const c = (raw ?? "devnet").replace("solana:", "");
  return c === "devnet" || c === "mainnet" ? c : null;
}

const SIG = /^[1-9A-HJ-NP-Za-km-z]{64,90}$/;
export const isSignature = (s: string) => SIG.test(s);

/** The note a witness signs. Short prefix of the pledge signature, like result notes. */
export const witnessMemo = (pledgeSig: string) =>
  `owlbrake:witness:v1:${pledgeSig.slice(0, 16)}`;

/** A fixed address for this pledge's witnesses. Nobody holds its key; it is only a search tag. */
export function witnessReference(pledgeSig: string): PublicKey {
  return new PublicKey(
    createHash("sha256").update(`owlbrake-witness:${pledgeSig}`).digest(),
  );
}

const RULES: Record<string, { title: string; text: string }> = {
  "max-trades": {
    text: "make at most 20 trades in any one day",
    title: "Max 20 trades a day",
  },
  "no-night": {
    text: "not trade between midnight and 6am",
    title: "No trading after midnight",
  },
  "no-revenge": {
    text: "wait 15 minutes after a losing sell before buying again",
    title: "No revenge buys",
  },
};

export type ParsedPledge = {
  rule: string;
  title: string;
  text: string;
  days: number;
  start: number;
  end: number;
};

/** Reads an Owlbrake pledge note. Null if the note is anything else. */
export function parsePledgeMemo(memo: string): ParsedPledge | null {
  const m =
    /^owlbrake:pledge:v1:(no-night|no-revenge|max-trades):(\d{1,2})d:(\d{10}):tz[+-]\d{1,4}$/.exec(
      memo.trim(),
    );
  if (!m) return null;
  const days = Number(m[2]);
  const start = Number(m[3]) * 1000;
  return {
    days,
    end: start + days * 86_400_000,
    rule: m[1],
    start,
    ...RULES[m[1]],
  };
}

export const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
