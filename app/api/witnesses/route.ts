import type { NextRequest } from "next/server";
import { rateLimited } from "@/lib/guard";
import { isSignature, parseCluster } from "@/lib/witness";
import { loadPledge, loadWitnesses } from "@/lib/witness-chain";

// GET /api/witnesses?pledge=<signature>&cluster=devnet|mainnet
// Who signed as a witness of this pledge (public chain data only).
export async function GET(request: NextRequest) {
  if (rateLimited(request)) {
    return Response.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429 },
    );
  }
  const pledge = request.nextUrl.searchParams.get("pledge")?.trim() ?? "";
  const cluster = parseCluster(request.nextUrl.searchParams.get("cluster"));
  if (!cluster || !isSignature(pledge)) {
    return Response.json(
      { error: "Send a pledge signature and a cluster (devnet or mainnet)." },
      { status: 400 },
    );
  }
  try {
    const p = await loadPledge(cluster, pledge);
    const witnesses = await loadWitnesses(cluster, pledge, p?.wallet);
    return Response.json({ cluster, pledge, witnesses });
  } catch (err) {
    console.error("witnesses failed", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Couldn't read witnesses from Solana right now." },
      { status: 502 },
    );
  }
}
