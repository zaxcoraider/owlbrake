"use client";
import { Transaction } from "@solana/web3.js";
import { useEffect, useState } from "react";

type Key = { toBase58(): string };
type Provider = {
  publicKey?: Key | null;
  connect(): Promise<unknown>;
  signTransaction(tx: Transaction): Promise<Transaction>;
};

/** Wallets inject a provider into their own in-app browser (desktop extensions do the same). */
function findProvider(): Provider | null {
  const w = window as unknown as Record<string, unknown> & {
    phantom?: { solana?: Provider };
  };
  return (
    w.phantom?.solana ??
    (w.solflare as Provider) ??
    (w.backpack as Provider) ??
    (w.solana as Provider) ??
    null
  );
}

const fromB64 = (s: string) =>
  Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));

const btn = {
  border: "none",
  borderRadius: 999,
  cursor: "pointer",
  display: "block",
  fontSize: 17,
  fontWeight: 650,
  padding: "16px 24px",
  textAlign: "center" as const,
  textDecoration: "none",
  width: "100%",
};

export function WitnessButton({
  pledge,
  cluster,
  pledger,
}: {
  pledge: string;
  cluster: string;
  pledger: string;
}) {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState<"idle" | "busy" | "done">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [sig, setSig] = useState<string | null>(null);

  useEffect(() => {
    // Some wallets inject their provider a moment after the page loads.
    const t = setTimeout(() => {
      setProvider(findProvider());
      setChecked(true);
    }, 300);
    return () => clearTimeout(t);
  }, []);

  async function witness() {
    if (!provider) return;
    setStep("busy");
    setMsg(null);
    try {
      await provider.connect();
      const account = provider.publicKey?.toBase58();
      if (!account) throw new Error("Your wallet didn't share an address.");
      if (account === pledger)
        throw new Error("This is your own pledge. Send the link to a friend.");
      const r = await fetch(
        `/api/actions/witness?pledge=${pledge}&cluster=${cluster}`,
        {
          body: JSON.stringify({ account }),
          headers: { "content-type": "application/json" },
          method: "POST",
        },
      );
      const b = await r.json();
      if (!r.ok)
        throw new Error(b.message ?? "Couldn't prepare the transaction.");
      const signed = await provider.signTransaction(
        Transaction.from(fromB64(b.transaction)),
      );
      const s = await fetch("/api/witness-send", {
        body: JSON.stringify({
          cluster,
          transaction: toB64(signed.serialize()),
        }),
        headers: { "content-type": "application/json" },
        method: "POST",
      });
      const sb = await s.json();
      if (!s.ok) throw new Error(sb.error ?? "Couldn't send it to Solana.");
      setSig(sb.signature);
      setStep("done");
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setMsg(
        /reject|cancel|denied|declin/i.test(m)
          ? "You cancelled in the wallet. Nothing was signed."
          : m,
      );
      setStep("idle");
    }
  }

  if (step === "done") {
    return (
      <div style={{ background: "#171B22", borderRadius: 20, padding: 20 }}>
        <p
          style={{
            color: "#3FBF9B",
            fontSize: 18,
            fontWeight: 650,
            margin: "0 0 6px",
          }}
        >
          You&apos;re their witness.
        </p>
        <p
          style={{ color: "#8B9099", fontSize: 14, lineHeight: 1.6, margin: 0 }}
        >
          It&apos;s written on Solana and shows on their pledge.{" "}
          <a
            href={`https://explorer.solana.com/tx/${sig}${cluster === "mainnet" ? "" : "?cluster=devnet"}`}
            style={{ color: "#8B9099" }}
          >
            See the proof
          </a>
        </p>
      </div>
    );
  }

  if (checked && !provider) {
    const here = window.location.href;
    const origin = window.location.origin;
    return (
      <div style={{ display: "grid", gap: 10 }}>
        <p style={{ color: "#8B9099", fontSize: 14, margin: "0 0 4px" }}>
          Open this page in your wallet to sign:
        </p>
        <a
          href={`https://phantom.app/ul/browse/${encodeURIComponent(here)}?ref=${encodeURIComponent(origin)}`}
          style={{ ...btn, background: "#9C8CFF", color: "#0E1116" }}
        >
          Open in Phantom
        </a>
        <a
          href={`https://solflare.com/ul/v1/browse/${encodeURIComponent(here)}?ref=${encodeURIComponent(origin)}`}
          style={{
            ...btn,
            background: "transparent",
            border: "1px solid #262B33",
            color: "#E9E7E2",
          }}
        >
          Open in Solflare
        </a>
      </div>
    );
  }

  return (
    <div>
      <button
        disabled={!provider || step === "busy"}
        onClick={() => void witness()}
        style={{
          ...btn,
          background: "#3FBF9B",
          color: "#0E1116",
          opacity: !provider || step === "busy" ? 0.6 : 1,
        }}
      >
        {step === "busy" ? "Waiting for your wallet…" : "Be their witness"}
      </button>
      {msg ? (
        <p
          style={{
            color: "#E0604A",
            fontSize: 14,
            lineHeight: 1.5,
            margin: "10px 0 0",
          }}
        >
          {msg}
        </p>
      ) : null}
    </div>
  );
}
