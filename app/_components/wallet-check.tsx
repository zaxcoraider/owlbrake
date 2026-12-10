"use client";
import { useState } from "react";
import { buildInsights, type Insight, type Kept } from "@/mobile/src/features/insights/util/insights";

// The live demo: any Solana wallet in, its real costly habits out.
// Same backend (/api/trades, CoinGecko) and the same insights engine as the Android app.
// Phone habits are left out on purpose: those are only ever computed on the owner's phone.

const SAMPLE = "D5DZxcFQ8uH3MLxvYu14P1B4BJyAv24xZWCe1eNB5dXK";
const APK = "https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk";

type Trades = {
  wallet: string;
  capped: boolean;
  coveredFrom: string;
  window: { days: number };
  summary: { trades: number; realisedPnlUsd: number; wins: number; losses: number };
  trades: Parameters<typeof buildInsights>[0];
  tokens: Record<string, { liquidityUsd?: number | null }>;
};

type Result = { wallet: string; trades: Trades; kept: Kept | null; costly: Insight[]; windowLabel: string };

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const usd = (x: number) => `$${Math.round(Math.abs(x)).toLocaleString("en-US")}`;

export function WalletCheck() {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function check(wallet: string) {
    const w = wallet.trim();
    if (!w) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/trades?wallet=${encodeURIComponent(w)}&days=90`);
      const body = await res.json().catch(() => null);
      if (!res.ok || !body) throw new Error(body?.error ?? "The Owlbrake server had a problem. Try again in a minute.");
      const trades = body as Trades;
      const liquidity = Object.fromEntries(
        Object.entries(trades.tokens).map(([mint, t]) => [mint, t.liquidityUsd ?? null]),
      );
      const windowLabel = trades.capped
        ? `since ${new Date(trades.coveredFrom).toLocaleDateString(undefined, { day: "numeric", month: "short" })}`
        : `last ${trades.window.days} days`;
      const r = buildInsights(trades.trades, null, { liquidity, windowLabel });
      const costly = r.insights.filter((i) => i.status === "ok" && i.verdict === "worse").slice(0, 3);
      setResult({ costly, kept: r.kept, trades, wallet: w, windowLabel });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="check">
      <form
        className="check-form"
        onSubmit={(e) => {
          e.preventDefault();
          void check(input);
        }}
      >
        <label htmlFor="wallet" className="sr-only">
          Solana wallet address
        </label>
        <input
          id="wallet"
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste any Solana wallet address"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={busy || input.trim().length < 32}>
          {busy ? "Reading…" : "Check habits"}
        </button>
      </form>
      <p className="check-try">
        No wallet handy?{" "}
        <button
          type="button"
          className="chip"
          disabled={busy}
          onClick={() => {
            setInput(SAMPLE);
            void check(SAMPLE);
          }}
        >
          Try a real, busy trader
        </button>
      </p>

      <div className="check-out" aria-live="polite">
        {busy ? (
          <p className="check-status">Reading up to 90 days of trades from CoinGecko…</p>
        ) : error ? (
          <p className="check-status bad">{error}</p>
        ) : result ? (
          <Report r={result} />
        ) : null}
      </div>
    </div>
  );
}

function Report({ r }: { r: Result }) {
  const s = r.trades.summary;
  if (s.trades === 0) {
    return (
      <p className="check-status">
        No Solana swaps for {short(r.wallet)} in the last 90 days, so there&apos;s nothing to learn yet. Try the busy
        trader above.
      </p>
    );
  }
  return (
    <div className="report">
      <p className="report-meta">
        {r.wallet === SAMPLE ? "Sample trader" : "Wallet"} <b>{short(r.wallet)}</b> · {s.trades.toLocaleString("en-US")}{" "}
        trades · {r.windowLabel}
      </p>
      <div className="report-figures">
        <div>
          <span className="label">Profit/loss on closed trades</span>
          <span className={`figure ${s.realisedPnlUsd < 0 ? "loss" : "gain"}`}>{s.realisedPnlUsd < 0 ? "−" : "+"}{usd(s.realisedPnlUsd)}</span>
        </div>
        <div>
          <span className="label">Money you&apos;d have kept</span>
          <span className="figure gain">{r.kept ? `+${usd(r.kept.usd)}` : "$0"}</span>
        </div>
      </div>
      {r.kept ? (
        <p className="report-line">
          {r.kept.trades.toLocaleString("en-US")} trades fit {r.kept.habits === 1 ? "one costly habit" : `${r.kept.habits} costly habits`} and lost{" "}
          {usd(r.kept.usd)} between them.
        </p>
      ) : null}
      {r.costly.length ? (
        <ul className="report-habits">
          {r.costly.map((i) => (
            <li key={i.id}>
              <strong>{i.title}</strong>
              <span>{i.proof}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="report-line">
          No costly habit is proven yet. Owlbrake only claims a pattern with 5+ trades on each side.
        </p>
      )}
      <p className="report-foot">
        Phone habits (late-night scrolling, buying straight from Telegram) are only worked out in the app, on your phone.{" "}
        <a href={APK}>Get the app</a> · Data by CoinGecko API
      </p>
    </div>
  );
}
