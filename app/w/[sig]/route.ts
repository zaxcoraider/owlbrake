import type { NextRequest } from "next/server";
import { isSignature, parseCluster } from "@/lib/witness";

// Short share link: owlbrake.app/w/<pledge signature>?c=devnet
// Sends the friend to the Blink (dial.to renders it and connects their wallet).
const API = "https://owlbrake.vercel.app";

export async function GET(request: NextRequest, { params }: { params: Promise<{ sig: string }> }) {
  const { sig } = await params;
  const cluster = parseCluster(request.nextUrl.searchParams.get("c"));
  if (!cluster || !isSignature(sig)) {
    return new Response("This witness link is broken.", { status: 400 });
  }
  const action = `${API}/api/actions/witness?pledge=${sig}&cluster=${cluster}`;
  return Response.redirect(
    `https://dial.to/?action=${encodeURIComponent(`solana-action:${action}`)}&cluster=${cluster}`,
    307,
  );
}
