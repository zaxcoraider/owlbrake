import { PublicKey } from "@solana/web3.js";
import { getTokenMarkets, getWalletPnl } from "@/lib/coingecko";
import { scanTokenAccounts } from "@/lib/solana-scan";
import { classify, type Pile } from "@/lib/classify";
import { MAX_TOKEN_ACCOUNTS } from "@/config/thresholds";

export type ScanRow = {
  account: string;
  mint: string;
  program: "spl" | "token2022";
  name: string | null;
  symbol: string | null;
  imageUrl: string | null;
  uiAmount: number;
  amountRaw: string;
  decimals: number;
  priceUsd: number | null;
  valueUsd: number | null;
  liquidityUsd: number | null;
  costUsd: number | null; // what you paid for what you still hold (avg buy price x amount)
  unrealizedPnlUsd: number | null;
  rentLamports: number;
  pile: Pile;
  reason: string;
  locked: boolean; // empty/frozen/NFT: user can't move it to another pile
};

export type ScanResult = {
  wallet: string;
  scannedAt: string;
  rows: ScanRow[];
  pnlComplete: boolean;
  truncated: boolean;
};

export async function GET(req: Request) {
  const address = new URL(req.url).searchParams.get("address") ?? "";
  let owner: PublicKey;
  try {
    owner = new PublicKey(address);
  } catch {
    return Response.json({ error: "That isn't a valid Solana address." }, { status: 400 });
  }

  try {
    const [accountsAll, pnl] = await Promise.all([
      scanTokenAccounts(owner),
      getWalletPnl(owner.toBase58()).catch(() => ({ byMint: new Map(), complete: false })),
    ]);
    const truncated = accountsAll.length > MAX_TOKEN_ACCOUNTS;
    const accounts = accountsAll.slice(0, MAX_TOKEN_ACCOUNTS);

    const heldMints = [...new Set(accounts.filter((a) => a.uiAmount > 0).map((a) => a.mint))];
    const markets = await getTokenMarkets(heldMints).catch(() => new Map());

    const rows: ScanRow[] = accounts.map((a) => {
      const m = markets.get(a.mint);
      const p = pnl.byMint.get(a.mint);
      const priceUsd = m?.priceUsd ?? null;
      const valueUsd = priceUsd !== null ? priceUsd * a.uiAmount : null;
      const costUsd = p?.averageBuyPriceUsd != null && a.uiAmount > 0 ? p.averageBuyPriceUsd * a.uiAmount : null;
      const unrealized = costUsd !== null ? (valueUsd ?? 0) - costUsd : null;
      const isNft = a.decimals === 0 && a.amountRaw === "1";
      const { pile, reason } = classify({
        mint: a.mint,
        uiAmount: a.uiAmount,
        valueUsd,
        liquidityUsd: m?.liquidityUsd ?? null,
        unrealizedPnlUsd: unrealized,
        isFrozen: a.isFrozen,
        isNft,
        listedOnCoingecko: Boolean(m?.coingeckoId),
      });
      return {
        account: a.account,
        mint: a.mint,
        program: a.program,
        name: m?.name ?? null,
        symbol: m?.symbol ?? null,
        imageUrl: m?.imageUrl ?? null,
        uiAmount: a.uiAmount,
        amountRaw: a.amountRaw,
        decimals: a.decimals,
        priceUsd,
        valueUsd,
        liquidityUsd: m?.liquidityUsd ?? null,
        costUsd,
        unrealizedPnlUsd: unrealized,
        rentLamports: a.rentLamports,
        pile,
        reason,
        locked: pile === "close" || a.isFrozen || isNft,
      };
    });

    const result: ScanResult = {
      wallet: owner.toBase58(),
      scannedAt: new Date().toISOString(),
      rows,
      pnlComplete: pnl.complete,
      truncated,
    };
    return Response.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Scan failed";
    return Response.json({ error: msg }, { status: 502 });
  }
}
