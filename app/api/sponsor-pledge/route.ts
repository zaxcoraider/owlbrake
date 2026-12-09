import type { NextRequest } from "next/server";
import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { isSolanaAddress, rateLimited } from "@/lib/guard";
import { isSponsorableMemo, parseSecretKey, walletOverLimit } from "@/lib/sponsor";

// POST /api/sponsor-pledge  { wallet, memo }
// Devnet only. Returns a transaction that Owlbrake has already signed as fee payer; the user's
// wallet adds its signature (the memo's signer) and the app sends it. See lib/sponsor.ts.
const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const DEVNET_RPC = process.env.SPONSOR_RPC_URL ?? "https://api.devnet.solana.com";
const MIN_SPONSOR_LAMPORTS = 100_000; // ~20 fees; below this, tell the app to fall back

export async function POST(request: NextRequest) {
  if (rateLimited(request)) {
    return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }
  const secret = parseSecretKey(process.env.SPONSOR_SECRET_KEY);
  if (!secret) {
    return Response.json({ error: "Fee sponsoring is not set up on this server." }, { status: 503 });
  }

  let body: { wallet?: unknown; memo?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON: { wallet, memo }." }, { status: 400 });
  }
  const wallet = typeof body.wallet === "string" ? body.wallet.trim() : "";
  const memo = typeof body.memo === "string" ? body.memo : "";
  if (!isSolanaAddress(wallet)) {
    return Response.json({ error: "That is not a valid Solana wallet address." }, { status: 400 });
  }
  if (!isSponsorableMemo(memo)) {
    return Response.json({ error: "Only Owlbrake pledge notes can be sponsored." }, { status: 400 });
  }
  if (walletOverLimit(wallet)) {
    return Response.json({ error: "This wallet used its free pledges for this hour." }, { status: 429 });
  }

  try {
    const sponsor = Keypair.fromSecretKey(secret);
    const user = new PublicKey(wallet);
    const connection = new Connection(DEVNET_RPC, "confirmed");
    const [balance, { blockhash, lastValidBlockHeight }] = await Promise.all([
      connection.getBalance(sponsor.publicKey),
      connection.getLatestBlockhash("confirmed"),
    ]);
    if (balance < MIN_SPONSOR_LAMPORTS) {
      return Response.json({ error: "Owlbrake's free-fee wallet is empty right now." }, { status: 503 });
    }

    const tx = new Transaction({ blockhash, feePayer: sponsor.publicKey, lastValidBlockHeight }).add(
      new TransactionInstruction({
        data: Buffer.from(memo, "utf8"),
        keys: [{ isSigner: true, isWritable: false, pubkey: user }],
        programId: MEMO_PROGRAM,
      }),
    );
    tx.partialSign(sponsor);
    const transaction = tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString("base64");

    return Response.json({ cluster: "devnet", feePayer: sponsor.publicKey.toBase58(), transaction });
  } catch (err) {
    console.error("sponsor-pledge failed", err);
    return Response.json({ error: "Could not prepare the sponsored pledge." }, { status: 502 });
  }
}
