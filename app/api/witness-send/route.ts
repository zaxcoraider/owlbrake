import type { NextRequest } from "next/server";
import { Transaction } from "@solana/web3.js";
import { rateLimited } from "@/lib/guard";
import { MEMO_PROGRAM, parseCluster } from "@/lib/witness";
import { connectionFor } from "@/lib/witness-chain";

// POST /api/witness-send  { cluster, transaction }  (base64, fully signed)
// Sends a signed witness transaction on the right network, so the friend's wallet
// doesn't need to be switched to devnet. Only Owlbrake witness notes are relayed.
export async function POST(request: NextRequest) {
  if (rateLimited(request))
    return Response.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429 },
    );
  let body: { cluster?: unknown; transaction?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Send JSON: { cluster, transaction }." },
      { status: 400 },
    );
  }
  const cluster = parseCluster(
    typeof body.cluster === "string" ? body.cluster : null,
  );
  if (
    !cluster ||
    typeof body.transaction !== "string" ||
    body.transaction.length > 2000
  ) {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  try {
    const raw = Buffer.from(body.transaction, "base64");
    const tx = Transaction.from(raw);
    const memo = tx.instructions.find((ix) =>
      ix.programId.equals(MEMO_PROGRAM),
    );
    if (
      !memo ||
      !memo.data.toString("utf8").startsWith("owlbrake:witness:v1:")
    ) {
      return Response.json(
        { error: "Only Owlbrake witness transactions are sent here." },
        { status: 400 },
      );
    }
    const conn = connectionFor(cluster);
    const signature = await conn.sendRawTransaction(raw, { maxRetries: 3 });
    await conn.confirmTransaction(signature, "confirmed");
    return Response.json({ signature });
  } catch (err) {
    console.error(
      "witness-send failed",
      err instanceof Error ? err.message : err,
    );
    return Response.json(
      { error: "Solana didn't accept it. Try again in a minute." },
      { status: 502 },
    );
  }
}
