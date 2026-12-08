"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import Board from "@/components/Board";
import type { ScanResult } from "@/app/api/scan/route";

// Wallet button touches window, so load it client-side only.
const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false },
);

export default function Home() {
  const { publicKey } = useWallet();
  const [watch, setWatch] = useState("");
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(address: string) {
    setLoading(true);
    setError(null);
    setScan(null);
    try {
      const res = await fetch(`/api/scan?address=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Scan failed");
      setScan(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }


  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10 flex-1 flex flex-col">
      <header className="flex items-center justify-between mb-16">
        <span className="font-serif text-2xl">Lossmint</span>
        <WalletMultiButton />
      </header>

      {!scan && !loading && (
        <section className="max-w-2xl">
          <h1 className="font-serif text-5xl md:text-6xl leading-tight">Close the year on your dead coins.</h1>
          <p className="mt-6 text-lg text-graphite">
            Sell what still sells, burn the rest, get your SOL back, and keep a loss report for tax time.
            You sign everything in your own wallet.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            {publicKey ? (
              <button onClick={() => run(publicKey.toBase58())} className="h-11 px-5 rounded-full bg-ink text-paper">
                Scan my wallet
              </button>
            ) : (
              <WalletMultiButton />
            )}
            <span className="text-graphite text-sm">or just look at any wallet:</span>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (watch.trim()) run(watch.trim());
              }}
            >
              <input
                value={watch}
                onChange={(e) => setWatch(e.target.value)}
                placeholder="Solana address"
                className="num text-sm bg-transparent border border-line rounded-full px-4 h-11 w-72 focus:outline-none focus:border-ink"
              />
              <button className="h-11 px-4 rounded-full border border-ink text-sm">Scan</button>
            </form>
          </div>
        </section>
      )}

      {loading && <p className="font-serif text-2xl text-graphite">Checking your tokens with CoinGecko…</p>}
      {error && <p className="text-brick mt-6">{error}</p>}
      {scan && <Board scan={scan} />}

      <footer className="mt-auto pt-16 text-xs text-graphite">
        Data by{" "}
        <a className="underline" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
          CoinGecko API
        </a>{" "}
        · Not tax advice · Built on Solana
      </footer>
    </main>
  );
}
