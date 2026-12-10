import type { NextRequest } from "next/server";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { isSolanaAddress, rateLimited } from "@/lib/guard";
import { walletOverLimit } from "@/lib/sponsor";
import { connectionFor, loadPledge, sponsor } from "@/lib/witness-chain";
import {
  BLOCKCHAIN_ID,
  isSignature,
  MEMO_PROGRAM,
  parseCluster,
  short,
  type WitnessCluster,
  witnessMemo,
  witnessReference,
} from "@/lib/witness";

// Solana Action (Blink): "Be a witness to this pledge".
// GET  /api/actions/witness?pledge=<signature>&cluster=devnet|mainnet  -> what the Blink shows
// POST same URL, body { account }                                    -> the transaction to sign
// On devnet Owlbrake pays the fee (like pledges). On mainnet the witness pays (~0.000005 SOL).

const ORIGIN = "https://owlbrake.vercel.app";
const MIN_SPONSOR_LAMPORTS = 100_000;

function headers(c: WitnessCluster) {
  return {
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Action-Version, X-Blockchain-Ids",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Expose-Headers": "X-Action-Version, X-Blockchain-Ids",
    "Content-Type": "application/json",
    "X-Action-Version": "2.4",
    "X-Blockchain-Ids": BLOCKCHAIN_ID[c],
  };
}

const fail = (c: WitnessCluster, message: string, status = 400) =>
  Response.json({ message }, { headers: headers(c), status });

function readParams(request: NextRequest) {
  const pledge = request.nextUrl.searchParams.get("pledge")?.trim() ?? "";
  const cluster = parseCluster(request.nextUrl.searchParams.get("cluster"));
  return { cluster, pledge };
}

export async function OPTIONS(request: NextRequest) {
  return new Response(null, {
    headers: headers(readParams(request).cluster ?? "devnet"),
  });
}

export async function GET(request: NextRequest) {
  const { cluster, pledge } = readParams(request);
  const c = cluster ?? "devnet";
  if (!cluster || !isSignature(pledge))
    return fail(c, "This witness link is broken.");
  if (rateLimited(request))
    return fail(c, "Too many requests. Try again in a minute.", 429);

  const p = await loadPledge(cluster, pledge).catch(() => null);
  const base = {
    icon: `${ORIGIN}/witness.png`,
    type: "action",
  };
  if (!p) {
    return Response.json(
      {
        ...base,
        description: "We couldn't find this pledge on Solana.",
        disabled: true,
        label: "Not found",
        title: "Owlbrake pledge",
      },
      { headers: headers(c) },
    );
  }
  const ended = p.closed || Date.now() > p.end;
  const net =
    cluster === "devnet"
      ? "Free: Owlbrake pays the fee (Solana devnet)."
      : "Network fee about 0.000005 SOL.";
  return Response.json(
    {
      ...base,
      description: ended
        ? `This ${p.days}-day pledge by ${short(p.wallet)} has already ended.`
        : `${short(p.wallet)} promised to ${p.text} for ${p.days} days, written on Solana. Sign once as their witness and your wallet shows on their pledge. Owlbrake checks the promise against their real trades. ${net}`,
      disabled: ended,
      label: ended ? "Pledge ended" : "Be their witness",
      title: `Witness a pledge: ${p.title}`,
    },
    { headers: headers(c) },
  );
}

export async function POST(request: NextRequest) {
  const { cluster, pledge } = readParams(request);
  const c = cluster ?? "devnet";
  if (!cluster || !isSignature(pledge))
    return fail(c, "This witness link is broken.");
  if (rateLimited(request))
    return fail(c, "Too many requests. Try again in a minute.", 429);

  let account = "";
  try {
    const body = (await request.json()) as { account?: unknown };
    account = typeof body.account === "string" ? body.account.trim() : "";
  } catch {
    return fail(c, "Send JSON: { account }.");
  }
  if (!isSolanaAddress(account))
    return fail(c, "That is not a valid Solana wallet address.");

  try {
    const p = await loadPledge(cluster, pledge);
    if (!p) return fail(c, "We couldn't find this pledge on Solana.", 404);
    if (p.closed || Date.now() > p.end)
      return fail(c, "This pledge has already ended.");
    if (p.wallet === account)
      return fail(
        c,
        "You can't witness your own pledge. Send the link to a friend.",
      );

    const witness = new PublicKey(account);
    const conn = connectionFor(cluster);
    const { blockhash, lastValidBlockHeight } =
      await conn.getLatestBlockhash("confirmed");

    const sp = cluster === "devnet" ? sponsor() : null;
    if (sponsor()?.publicKey.toBase58() === account)
      return fail(c, "That wallet can't be a witness.");
    if (cluster === "devnet") {
      if (!sp)
        return fail(c, "Free witnessing is not set up on this server.", 503);
      if (walletOverLimit(account))
        return fail(
          c,
          "This wallet used its free signatures for this hour.",
          429,
        );
      if ((await conn.getBalance(sp.publicKey)) < MIN_SPONSOR_LAMPORTS) {
        return fail(c, "Owlbrake's free-fee wallet is empty right now.", 503);
      }
    }

    // A 0-SOL transfer to the pledger carries the search tag (a read-only key nobody can sign for).
    const tag = SystemProgram.transfer({
      fromPubkey: witness,
      lamports: 0,
      toPubkey: new PublicKey(p.wallet),
    });
    tag.keys.push({
      isSigner: false,
      isWritable: false,
      pubkey: witnessReference(pledge),
    });

    const tx = new Transaction({
      blockhash,
      feePayer: sp?.publicKey ?? witness,
      lastValidBlockHeight,
    }).add(
      new TransactionInstruction({
        data: Buffer.from(witnessMemo(pledge), "utf8"),
        keys: [{ isSigner: true, isWritable: false, pubkey: witness }],
        programId: MEMO_PROGRAM,
      }),
      tag,
    );
    if (sp) tx.partialSign(sp);

    return Response.json(
      {
        message: `You're now a witness to ${short(p.wallet)}'s pledge. Thanks for backing them.`,
        transaction: tx
          .serialize({ requireAllSignatures: false, verifySignatures: false })
          .toString("base64"),
        type: "transaction",
      },
      { headers: headers(c) },
    );
  } catch (err) {
    console.error(
      "witness action failed",
      err instanceof Error ? err.message : err,
    );
    return fail(
      c,
      "Could not prepare the witness transaction. Try again shortly.",
      502,
    );
  }
}
