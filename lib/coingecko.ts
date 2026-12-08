import "server-only";
import { MAX_PNL_PAGES } from "@/config/thresholds";

// Every CoinGecko call goes through this file. The key never leaves the server.
const BASE = "https://pro-api.coingecko.com/api/v3";
const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; data: unknown }>();

async function cg<T>(path: string): Promise<T> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error("COINGECKO_API_KEY is not set");

  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data as T;

  const res = await fetch(BASE + path, {
    headers: { "x-cg-pro-api-key": key, accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} on ${path.split("?")[0]}`);
  const data = (await res.json()) as T;
  cache.set(path, { at: Date.now(), data });
  return data;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export type TokenMarket = {
  address: string;
  name: string | null;
  symbol: string | null;
  imageUrl: string | null;
  priceUsd: number | null;
  liquidityUsd: number | null;
  coingeckoId: string | null;
};

type MultiResp = {
  data: { attributes: Record<string, unknown> }[];
};

/** Price, liquidity and metadata for many Solana tokens (50 per call). */
export async function getTokenMarkets(mints: string[]): Promise<Map<string, TokenMarket>> {
  const out = new Map<string, TokenMarket>();
  for (let i = 0; i < mints.length; i += 50) {
    const batch = mints.slice(i, i + 50);
    const resp = await cg<MultiResp>(
      `/onchain/networks/solana/tokens/multi/${batch.join(",")}`,
    );
    for (const { attributes: a } of resp.data ?? []) {
      const address = String(a.address);
      const image = typeof a.image_url === "string" && a.image_url !== "missing.png" ? a.image_url : null;
      out.set(address, {
        address,
        name: (a.name as string) ?? null,
        symbol: (a.symbol as string) ?? null,
        imageUrl: image,
        priceUsd: num(a.price_usd),
        liquidityUsd: num(a.total_reserve_in_usd),
        coingeckoId: (a.coingecko_coin_id as string) ?? null,
      });
    }
  }
  return out;
}

export type TokenPnl = {
  address: string;
  averageBuyPriceUsd: number | null;
  totalBuyUsd: number | null;
  totalSellUsd: number | null;
  realizedPnlUsd: number | null;
  unrealizedPnlUsd: number | null;
};

type PnlResp = {
  data: { attributes: { total_tokens?: number; token_stats?: Record<string, unknown>[] } };
};

/** What the wallet paid for each token, from CoinGecko wallet PnL. */
export async function getWalletPnl(
  wallet: string,
): Promise<{ byMint: Map<string, TokenPnl>; complete: boolean }> {
  const byMint = new Map<string, TokenPnl>();
  let total = 0;
  for (let page = 1; page <= MAX_PNL_PAGES; page++) {
    const resp = await cg<PnlResp>(
      `/onchain/wallets/${wallet}/pnl?networks=solana&per_page=100&page=${page}`,
    );
    const a = resp.data?.attributes ?? {};
    total = a.total_tokens ?? total;
    const stats = a.token_stats ?? [];
    for (const t of stats) {
      const address = String(t.address);
      byMint.set(address, {
        address,
        averageBuyPriceUsd: num(t.average_buy_price_usd),
        totalBuyUsd: num(t.total_buy_usd),
        totalSellUsd: num(t.total_sell_usd),
        realizedPnlUsd: num(t.realized_pnl_usd),
        unrealizedPnlUsd: num(t.unrealized_pnl_usd),
      });
    }
    if (stats.length < 100) break;
  }
  return { byMint, complete: byMint.size >= total };
}
