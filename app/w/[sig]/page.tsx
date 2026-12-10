import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { isSignature, parseCluster, short } from "@/lib/witness";
import { loadPledge, loadWitnesses } from "@/lib/witness-chain";
import { WitnessButton } from "./witness-button";

// owlbrake.app/w/<pledge signature>?c=devnet: the page a friend opens from a shared link.
// Shows the pledge from Solana and lets them sign once as a witness with their own wallet.

const c = {
  ink: "#0E1116",
  line: "#262B33",
  green: "#3FBF9B",
  violet: "#9C8CFF",
  white: "#E9E7E2",
  fog: "#8B9099",
};

type Props = {
  params: Promise<{ sig: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function read(props: Props) {
  const { sig } = await props.params;
  const sp = await props.searchParams;
  const cluster = parseCluster(typeof sp.c === "string" ? sp.c : null);
  if (!cluster || !isSignature(sig)) return null;
  const pledge = await loadPledge(cluster, sig).catch(() => null);
  // Checked here, outside rendering: "now" is read once per request.
  const ended = pledge ? pledge.closed || Date.now() > pledge.end : true;
  return { cluster, ended, pledge, sig };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await read(props);
  const title = r?.pledge
    ? `Be a witness: ${r.pledge.title}`
    : "Owlbrake pledge";
  const description = r?.pledge
    ? `${short(r.pledge.wallet)} promised to ${r.pledge.text} for ${r.pledge.days} days, on Solana. One tap to witness.`
    : "A trading promise written on Solana.";
  return {
    description,
    openGraph: { description, images: ["/witness.png"], title },
    title,
  };
}

export default function WitnessPage(props: Props) {
  return (
    <main
      style={{
        background: c.ink,
        color: c.white,
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
      }}
    >
      <div
        style={{ margin: "0 auto", maxWidth: 520, padding: "40px 22px 56px" }}
      >
        <Link
          href="/"
          style={{ color: c.fog, fontSize: 14, textDecoration: "none" }}
        >
          Owlbrake
        </Link>
        <Suspense
          fallback={
            <p style={{ color: c.fog, marginTop: 28 }}>
              Reading the pledge on Solana…
            </p>
          }
        >
          <Pledge {...props} />
        </Suspense>
      </div>
    </main>
  );
}

async function Pledge(props: Props) {
  const r = await read(props);
  const p = r?.pledge ?? null;
  const witnesses =
    r && p
      ? await loadWitnesses(r.cluster, r.sig, p.wallet).catch(() => [])
      : [];
  const ended = r?.ended ?? true;
  const explorer = (s: string) =>
    `https://explorer.solana.com/tx/${s}${r?.cluster === "mainnet" ? "" : "?cluster=devnet"}`;

  return (
    <>
      {!r || !p ? (
        <>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 650,
              lineHeight: 1.2,
              margin: "28px 0 12px",
            }}
          >
            Pledge not found
          </h1>
          <p style={{ color: c.fog, lineHeight: 1.6 }}>
            This link doesn&apos;t point to an Owlbrake pledge on Solana. Ask
            your friend to share it again from the app.
          </p>
        </>
      ) : (
        <>
          <p style={{ color: c.violet, fontSize: 15, margin: "28px 0 6px" }}>
            {short(p.wallet)} made a promise on Solana
          </p>
          <h1
            style={{
              fontSize: 34,
              fontWeight: 650,
              lineHeight: 1.15,
              margin: "0 0 12px",
            }}
          >
            {p.title}
          </h1>
          <p
            style={{
              color: c.white,
              fontSize: 17,
              lineHeight: 1.6,
              margin: "0 0 8px",
            }}
          >
            For {p.days} days they will {p.text}. Owlbrake checks it against
            their real trades.
          </p>
          <p style={{ color: c.fog, fontSize: 14, margin: "0 0 28px" }}>
            {ended
              ? "This pledge has ended."
              : `Ends ${new Date(p.end).toUTCString().slice(0, 22)} UTC`}{" "}
            ·{" "}
            <a href={explorer(r.sig)} style={{ color: c.fog }}>
              see it on Solana
            </a>
          </p>

          {ended ? null : (
            <WitnessButton
              cluster={r.cluster}
              pledge={r.sig}
              pledger={p.wallet}
            />
          )}

          <div
            style={{
              borderTop: `1px solid ${c.line}`,
              marginTop: 32,
              paddingTop: 20,
            }}
          >
            <p style={{ fontSize: 16, fontWeight: 600, margin: "0 0 10px" }}>
              {witnesses.length === 0
                ? "No witnesses yet"
                : witnesses.length === 1
                  ? "1 witness"
                  : `${witnesses.length} witnesses`}
            </p>
            {witnesses.map((w) => (
              <p
                key={w.wallet}
                style={{ color: c.fog, fontSize: 14, margin: "6px 0" }}
              >
                <span style={{ color: c.violet }}>●</span> {short(w.wallet)} ·{" "}
                <a href={explorer(w.signature)} style={{ color: c.fog }}>
                  proof
                </a>
              </p>
            ))}
          </div>
          <p
            style={{
              color: c.fog,
              fontSize: 13,
              lineHeight: 1.6,
              marginTop: 32,
            }}
          >
            {r.cluster === "devnet"
              ? "Solana devnet (test network). Owlbrake pays the fee. Signing only adds your wallet as a witness: no funds move."
              : "Solana mainnet. Network fee about 0.000005 SOL. Signing only adds your wallet as a witness: no funds move."}{" "}
            <Link href="/" style={{ color: c.green }}>
              What is Owlbrake?
            </Link>
          </p>
        </>
      )}
    </>
  );
}
