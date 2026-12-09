// Test networks (devnet/testnet) need a little free SOL for fees.
// Checked 9 Dec 2026: the public devnet RPC faucet is closed ("Request test SOL at
// https://faucet.solana.com"), so the app can't fetch it itself; it points to the web faucet.
export const FAUCET_URL = 'https://faucet.solana.com'

/** True when the network is a test network with free SOL. */
export function isTestCluster(clusterId: string) {
  return clusterId === 'solana:devnet' || clusterId === 'solana:testnet'
}
