import "server-only";
import { MAX_PNL_PAGES, MAX_TRADE_PAGES } from "@/config/thresholds";
import type { RawTrade } from "@/lib/pnl";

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

type TradesResp = {
  data?: { attributes: Record<string, unknown> }[];
  meta?: { next_cursor?: string | null };
};

export type WalletTradesResult = {
  trades: RawTrade[];
  /** true if we stopped at MAX_TRADE_PAGES before reaching the start of the window */
  capped: boolean;
  /** Trades are complete from this time (ms) on. Equals the requested start unless capped. */
  coveredFromMs: number;
};

/**
 * Every swap a wallet made between two ISO dates, newest first.
 * 300 per page (the max), following the cursor, capped at MAX_TRADE_PAGES pages.
 */
/** CoinGecko rejects a wallet-trades window longer than this ("window cannot exceed 30 days"). */
const TRADE_WINDOW_MS = 30 * 86_400_000;
// CoinGecko wants YYYY-MM-DDTHH:MM
const cgIso = (ms: number) => new Date(ms).toISOString().slice(0, 16);

/**
 * All swaps of a wallet between two times, newest 30-day chunk first.
 * One page budget (MAX_TRADE_PAGES) is shared by all chunks. If it runs out, `capped` is true
 * and `coveredFromMs` says how far back the data really goes (only trades after it are complete).
 */
export async function getWalletTrades(
  wallet: string,
  fromMs: number,
  toMs: number,
): Promise<WalletTradesResult> {
  const trades: RawTrade[] = [];
  const seen = new Set<string>();
  let pagesLeft = MAX_TRADE_PAGES;
  for (let chunkTo = toMs; chunkTo > fromMs; chunkTo -= TRADE_WINDOW_MS) {
    const chunkFrom = Math.max(fromMs, chunkTo - TRADE_WINDOW_MS);
    let cursor: string | null = null;
    let oldestInChunk = chunkTo;
    do {
      if (pagesLeft === 0) return { trades, capped: true, coveredFromMs: oldestInChunk };
      pagesLeft--;
      const qs = new URLSearchParams({ per_page: "300", from: cgIso(chunkFrom), to: cgIso(chunkTo) });
      if (cursor) qs.set("cursor", cursor);
      const resp: TradesResp = await cg<TradesResp>(
        `/onchain/networks/solana/wallets/${wallet}/trades?${qs.toString()}`,
      );
      const rows = resp.data ?? [];
      for (const { attributes: a } of rows) {
        const time = String(a.block_timestamp);
        // Neighbouring chunks share their edge minute: skip a row we already have.
        const key = `${a.tx_hash}|${a.from_token_address}|${a.to_token_address}|${a.from_token_amount}`;
        if (seen.has(key)) continue;
        seen.add(key);
        oldestInChunk = Math.min(oldestInChunk, Date.parse(time));
        trades.push({
          txHash: String(a.tx_hash),
          time,
          gaveMint: String(a.from_token_address),
          gaveAmount: num(a.from_token_amount) ?? 0,
          gavePriceUsd: num(a.price_from_in_usd) ?? 0,
          gotMint: String(a.to_token_address),
          gotAmount: num(a.to_token_amount) ?? 0,
          gotPriceUsd: num(a.price_to_in_usd) ?? 0,
          volumeUsd: num(a.volume_in_usd) ?? 0,
        });
      }
      cursor = rows.length ? (resp.meta?.next_cursor ?? null) : null;
    } while (cursor);
  }
  return { trades, capped: false, coveredFromMs: fromMs };
}

// ---------- Token check ("check before you buy") ----------

/** Raw safety + market facts for one Solana token, straight from CoinGecko onchain. */
export type TokenFacts = {
  address: string;
  name: string | null;
  symbol: string | null;
  imageUrl: string | null;
  priceUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  fdvUsd: number | null;
  /** GeckoTerminal trust score, 0–100. */
  gtScore: number | null;
  gtVerified: boolean;
  /** "yes" / "no" / "unknown" as CoinGecko gives it; null = no data. */
  honeypot: string | null;
  /** true = creator can still mint / freeze; false = revoked; null = unknown. */
  mintAuthority: boolean | null;
  freezeAuthority: boolean | null;
  holders: number | null;
  top10Pct: number | null;
  devPct: number | null;
  /** false = still on its launchpad bonding curve (e.g. pump.fun), null = not a launchpad token. */
  launchpadDone: boolean | null;
  /** When the biggest pool was created (ISO), and its recent move. */
  poolCreatedAt: string | null;
  change1hPct: number | null;
  change24hPct: number | null;
  buys1h: number | null;
  sells1h: number | null;
};

const authority = (v: unknown): boolean | null =>
  v === null || v === undefined || v === "" ? null : v === "no" ? false : true;


async function cgOr404<T>(path: string): Promise<T | null> {
  try {
    return await cg<T>(path);
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("CoinGecko 404")) return null;
    throw e;
  }
}

type Obj = Record<string, unknown>;
type TokenResp = { data?: { attributes: Obj }; included?: { type: string; attributes: Obj }[] };
type InfoResp = { data?: { attributes: Obj } };
type PoolResp = { data?: { relationships?: { base_token?: { data?: { id?: string } } } } };

/**
 * Safety and market facts for a token. `address` may be a token mint or a pool address
 * (people paste GeckoTerminal/DEX links, which hold the pool): a pool is resolved to its base token.
 * Costs 2 CoinGecko calls (3 when a pool address is given).
 */
export async function getTokenFacts(address: string): Promise<TokenFacts | null> {
  let mint = address;
  let token = await cgOr404<TokenResp>(`/onchain/networks/solana/tokens/${mint}?include=top_pools`);
  if (!token?.data) {
    const pool = await cgOr404<PoolResp>(`/onchain/networks/solana/pools/${address}`);
    const id = pool?.data?.relationships?.base_token?.data?.id;
    if (!id) return null;
    mint = id.replace(/^solana_/, "");
    token = await cgOr404<TokenResp>(`/onchain/networks/solana/tokens/${mint}?include=top_pools`);
    if (!token?.data) return null;
  }
  const info = await cgOr404<InfoResp>(`/onchain/networks/solana/tokens/${mint}/info`);

  const t = token.data.attributes;
  const i = info?.data?.attributes ?? {};
  const pool = token.included?.find((x) => x.type === "pool")?.attributes ?? {};
  const change = (pool.price_change_percentage ?? {}) as Obj;
  const tx1h = ((pool.transactions as Obj | undefined)?.h1 ?? {}) as Obj;
  const holders = (i.holders ?? {}) as Obj;
  const dist = (holders.distribution_percentage ?? {}) as Obj;
  const launch = (i.launchpad_details ?? t.launchpad_details) as Obj | null | undefined;
  const image = typeof t.image_url === "string" && t.image_url !== "missing.png" ? t.image_url : null;

  return {
    address: mint,
    name: (t.name as string) ?? null,
    symbol: (t.symbol as string) ?? null,
    imageUrl: image,
    priceUsd: num(t.price_usd),
    liquidityUsd: num(t.total_reserve_in_usd),
    volume24hUsd: num((t.volume_usd as Obj | undefined)?.h24),
    fdvUsd: num(t.fdv_usd),
    gtScore: num(i.gt_score),
    gtVerified: i.gt_verified === true,
    honeypot: typeof i.is_honeypot === "string" ? i.is_honeypot : i.is_honeypot === true ? "yes" : i.is_honeypot === false ? "no" : null,
    mintAuthority: authority(i.mint_authority),
    freezeAuthority: authority(i.freeze_authority),
    holders: num(holders.count),
    top10Pct: num(dist.top_10),
    devPct: num(i.developer_holding_percentage),
    launchpadDone: launch ? launch.completed === true : null,
    poolCreatedAt: typeof pool.pool_created_at === "string" ? pool.pool_created_at : null,
    change1hPct: num(change.h1),
    change24hPct: num(change.h24),
    buys1h: num(tx1h.buys),
    sells1h: num(tx1h.sells),
  };
}
