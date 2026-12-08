import "server-only";
import { Connection, PublicKey } from "@solana/web3.js";
import { TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from "@solana/spl-token";

type ParsedInfo = {
  mint: string;
  state: string;
  tokenAmount: { amount: string; decimals: number; uiAmount: number | null; uiAmountString?: string };
};

export type TokenAccount = {
  account: string; // token account address
  mint: string;
  program: "spl" | "token2022";
  amountRaw: string;
  decimals: number;
  uiAmount: number;
  rentLamports: number; // SOL locked in this account, returned on close
  isFrozen: boolean;
};

export function serverConnection() {
  const raw = process.env.SOLANA_RPC_URL?.trim();
  if (!raw) throw new Error("SOLANA_RPC_URL is not set");
  // Accept a full RPC URL, or just a bare Helius API key.
  const url = /^https?:\/\//.test(raw) ? raw : `https://mainnet.helius-rpc.com/?api-key=${raw}`;
  return new Connection(url, "confirmed");
}

/** Every token account the wallet owns, including empty ones. */
export async function scanTokenAccounts(owner: PublicKey): Promise<TokenAccount[]> {
  const conn = serverConnection();
  const programs = [
    { id: TOKEN_PROGRAM_ID, name: "spl" as const },
    { id: TOKEN_2022_PROGRAM_ID, name: "token2022" as const },
  ];
  const results = await Promise.all(
    programs.map((p) => conn.getParsedTokenAccountsByOwner(owner, { programId: p.id }).then((r) => ({ p, r }))),
  );

  const out: TokenAccount[] = [];
  for (const { p, r } of results) {
    for (const { pubkey, account } of r.value) {
      const info = (account.data as { parsed: { info: ParsedInfo } }).parsed.info;
      const amt = info.tokenAmount;
      out.push({
        account: pubkey.toBase58(),
        mint: info.mint,
        program: p.name,
        amountRaw: amt.amount,
        decimals: amt.decimals,
        uiAmount: Number(amt.uiAmountString ?? amt.uiAmount ?? 0),
        rentLamports: account.lamports,
        isFrozen: info.state === "frozen",
      });
    }
  }
  return out;
}
