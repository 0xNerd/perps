import { PublicKey, Connection, LAMPORTS_PER_SOL } from '@solana/web3.js';

export const getSolanaBalance = async (connection: Connection, publicKey: PublicKey) => {
    const balance = await connection.getBalance(publicKey);
    // convert lamports to SOL
    return balance / LAMPORTS_PER_SOL;
};

export const formatVolume = (volume: number) => {
    if (volume >= 1e9) {
      return `$${(volume / 1e9).toFixed(1)}B`;
    }
    return `$${(volume / 1e6).toFixed(1)}M`;
};

export async function getRecentFees(
  connection: Connection,
  accounts?: PublicKey[]
) {
  const recentFees = await connection.getRecentPrioritizationFees(
    {lockedWritableAccounts: accounts ? accounts : undefined}
  )

  return recentFees;
}