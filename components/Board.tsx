"use client";

import { useMemo, useState } from "react";
import type { ScanResult, ScanRow } from "@/app/api/scan/route";
import type { Pile } from "@/lib/classify";

const LAMPORTS = 1_000_000_000;
const usd = (n: number | null) =>
  n === null ? "unknown" : n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n !== 0 && Math.abs(n) < 1 ? 4 : 2 });
const sol = (lamports: number) => (lamports / LAMPORTS).toFixed(4);

const PILES: { key: Pile; title: string; hint: string; color: string }[] = [
  { key: "sell", title: "Sell", hint: "Still has buyers. Selling locks in the loss.", color: "text-inkblue" },
  { key: "burn", title: "Burn", hint: "Nobody's buying. Burn it and get the rent SOL back.", color: "text-ash" },
  { key: "keep", title: "Keep", hint: "Untouched.", color: "text-mint" },
];

export default function Board({ scan }: { scan: ScanResult }) {
  const [piles, setPiles] = useState<Record<string, Pile>>(
    () => Object.fromEntries(scan.rows.map((r) => [r.account, r.pile])),
  );

  const rows = scan.rows;
  const empties = rows.filter((r) => r.pile === "close");
  const inPile = (p: Pile) => rows.filter((r) => r.pile !== "close" && piles[r.account] === p);

  const totals = useMemo(() => {
    const touched = rows.filter((r) => ["sell", "burn", "close"].includes(piles[r.account]));
    const rent = touched.reduce((s, r) => s + r.rentLamports, 0);
    const loss = touched
      .filter((r) => r.unrealizedPnlUsd !== null && r.unrealizedPnlUsd < 0)
      .reduce((s, r) => s + (r.unrealizedPnlUsd ?? 0), 0);
    const unknownCost = touched.filter((r) => r.uiAmount > 0 && r.costUsd === null).length;
    return { rent, loss, count: touched.length, unknownCost };
  }, [rows, piles]);

  const move = (r: ScanRow, to: Pile) => setPiles((p) => ({ ...p, [r.account]: to }));

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-px bg-line border border-line rounded-xl overflow-hidden mb-8">
        <Stat label="SOL you get back" value={`+${sol(totals.rent)} SOL`} accent="text-mint" />
        <Stat label="Loss you'd lock in" value={usd(totals.loss)} accent="text-brick" />
        <Stat label="Accounts touched" value={String(totals.count)} />
      </div>

      {totals.unknownCost > 0 && (
        <p className="text-sm text-graphite mb-6">
          {totals.unknownCost} token{totals.unknownCost > 1 ? "s have" : " has"} no buy price on record (maybe
          received, not bought), so they&apos;re left out of the loss total.
          {!scan.pnlComplete && " This wallet has lots of trades; only the most recent were checked."}
        </p>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {PILES.map((p) => (
          <section key={p.key}>
            <h2 className={`font-serif text-2xl ${p.color}`}>
              {p.title} <span className="num text-base text-graphite">{inPile(p.key).length}</span>
            </h2>
            <p className="text-sm text-graphite mb-3">{p.hint}</p>
            <ul className="space-y-2">
              {inPile(p.key).map((r) => (
                <Row key={r.account} r={r} current={p.key} onMove={(to) => move(r, to)} />
              ))}
              {inPile(p.key).length === 0 && <li className="text-sm text-graphite italic">Nothing here.</li>}
            </ul>
          </section>
        ))}
      </div>

      {empties.length > 0 && (
        <p className="mt-8 text-sm text-graphite">
          Plus <span className="num text-ink">{empties.length}</span> empty account{empties.length > 1 ? "s" : ""} holding{" "}
          <span className="num text-mint">{sol(empties.reduce((s, r) => s + r.rentLamports, 0))} SOL</span>. They&apos;ll be closed too.
        </p>
      )}

      <p className="mt-10 text-xs text-graphite">
        Not tax advice. Prices, liquidity and buy prices: Data by{" "}
        <a className="underline" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
          CoinGecko API
        </a>
        .
      </p>
    </div>
  );
}

function Stat({ label, value, accent = "" }: { label: string; value: string; accent?: string }) {
  return (
    <div className="bg-paper p-4">
      <div className="text-xs uppercase tracking-wide text-graphite">{label}</div>
      <div className={`num text-xl mt-1 ${accent}`}>{value}</div>
    </div>
  );
}

function Row({ r, current, onMove }: { r: ScanRow; current: Pile; onMove: (to: Pile) => void }) {
  const label = r.symbol ?? `${r.mint.slice(0, 4)}…${r.mint.slice(-4)}`;
  return (
    <li className="border border-line rounded-lg p-3 bg-paper">
      <div className="flex items-center gap-3">
        {r.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.imageUrl} alt="" className="w-7 h-7 rounded-full" />
        ) : (
          <div className="w-7 h-7 rounded-full bg-line" />
        )}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{label}</div>
          <div className="text-xs text-graphite truncate" title={r.reason}>{r.reason}</div>
        </div>
        <div className="text-right">
          <div className="num text-sm" title="Value now (CoinGecko)">{usd(r.valueUsd)}</div>
          {r.unrealizedPnlUsd !== null && (
            <div className={`num text-xs ${r.unrealizedPnlUsd < 0 ? "text-brick" : "text-mint"}`} title={`Paid ${usd(r.costUsd)} (CoinGecko wallet PnL)`}>
              {r.unrealizedPnlUsd < 0 ? "" : "+"}
              {usd(r.unrealizedPnlUsd)}
            </div>
          )}
        </div>
      </div>
      {!r.locked && (
        <div className="flex gap-2 mt-2 text-xs">
          {(["sell", "burn", "keep"] as Pile[])
            .filter((p) => p !== current)
            .map((p) => (
              <button key={p} onClick={() => onMove(p)} className="px-2 py-1 rounded-full border border-line hover:border-ink capitalize">
                → {p}
              </button>
            ))}
        </div>
      )}
    </li>
  );
}
