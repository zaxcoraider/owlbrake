import { ALWAYS_KEEP_MINTS, MIN_LIQUIDITY_USD, MIN_SELL_VALUE_USD } from "@/config/thresholds";

export type Pile = "sell" | "burn" | "keep" | "close";

export type ClassifyInput = {
  mint: string;
  uiAmount: number;
  valueUsd: number | null;
  liquidityUsd: number | null;
  unrealizedPnlUsd: number | null;
  isFrozen: boolean;
  isNft: boolean;
  listedOnCoingecko: boolean;
};

/**
 * Sort one token into a pile, with a plain-English reason.
 * "close" = empty account: nothing to sell or burn, just reclaim rent.
 * The user can move anything (except empty/frozen) between piles in the UI.
 */
export function classify(t: ClassifyInput): { pile: Pile; reason: string } {
  if (t.isFrozen) return { pile: "keep", reason: "Frozen by the token's issuer, can't be moved" };
  if (t.isNft) return { pile: "keep", reason: "Looks like an NFT, not handled yet" };
  if (t.uiAmount === 0) return { pile: "close", reason: "Empty account, just holding your SOL" };
  if (ALWAYS_KEEP_MINTS.has(t.mint)) return { pile: "keep", reason: "SOL / stablecoin" };
  if (t.unrealizedPnlUsd !== null && t.unrealizedPnlUsd > 0)
    return { pile: "keep", reason: "You're in profit on this one" };

  const liquid = t.liquidityUsd !== null && t.liquidityUsd >= MIN_LIQUIDITY_USD;
  const worthIt = t.valueUsd !== null && t.valueUsd >= MIN_SELL_VALUE_USD;

  if (liquid && worthIt) return { pile: "sell", reason: "Still has buyers" };
  // Safety: never default-burn a coin CoinGecko lists if we couldn't price it.
  if (t.listedOnCoingecko && t.valueUsd === null)
    return { pile: "keep", reason: "Listed on CoinGecko but no price right now, check it yourself" };
  if (t.liquidityUsd === null && t.valueUsd === null)
    return { pile: "burn", reason: "No price or pool found, nobody is buying" };
  if (t.valueUsd === null) return { pile: "burn", reason: "No price found, nobody is buying" };
  if (!liquid) return { pile: "burn", reason: "Almost no money in its pools, can't really be sold" };
  return { pile: "burn", reason: "Worth less than the fees to sell it" };
}
