import { PoolAccount } from "@/lib/PoolAccount";
import { TokenE } from "@/lib/Token";
import { UserAccount } from "@/lib/UserAccount";
import { fetchLPBalance, fetchTokenBalance, fetchUserPositions, fetchUserOrders, fetchUserDeposits, fetchUserHistory } from "@/utils/retrieveData";
import { Connection, PublicKey } from "@solana/web3.js";

export default async function getUserLpAll(
  connection: Connection,
  publicKey: PublicKey,
  poolData: Record<string, PoolAccount>
): Promise<Record<string, number>> {
  let lpTokenAccounts: Record<string, number> = {};
  let promises = Object.values(poolData).map(async (pool) => {
    lpTokenAccounts[pool.address.toString()] = await fetchLPBalance(
      new PublicKey(pool.lpData.address),
      publicKey,
      connection
    );
  });

  await Promise.all(promises);

  return lpTokenAccounts;
}

export async function getUserTokenAll(
  connection: Connection,
  publicKey: PublicKey,
  poolData: Record<string, PoolAccount>
): Promise<Record<TokenE, number>> {
  let tokens: TokenE[] = [];

  Object.values(poolData).forEach((pool) => {
    tokens.push(...pool.getTokenList());
  });

  tokens = Array.from(new Set(tokens));

  // Initialize tokenBalances with all TokenE enum values set to 0
  let tokenBalances: Record<TokenE, number> = Object.values(TokenE).reduce(
    (acc, token) => ({ ...acc, [token]: 0 }),
    {} as Record<TokenE, number>
  );

  let promises = tokens.map(async (token) => {
    try {
      tokenBalances[token] = await fetchTokenBalance(
        token,
        publicKey,
        connection
      );
    } catch (error) {
      console.error(`Error fetching balance for token ${token}:`, error);
      tokenBalances[token] = 0; // Provide a default value on error
    }
  });
  await Promise.all(promises);
  return tokenBalances;
}

export async function getAllUserData(
  connection: Connection,
  publicKey: PublicKey,
  poolData: Record<string, PoolAccount>
): Promise<UserAccount> {
  let lpBalances = await getUserLpAll(connection, publicKey, poolData);

  let tokenBalances = await getUserTokenAll(connection, publicKey, poolData);

  let positions = await fetchUserPositions(publicKey); // using indexer
  
  let orders = await fetchUserOrders(publicKey, positions); // using indexer

  let deposits = await fetchUserDeposits(publicKey); // using indexer

  let traderHistory = await fetchUserHistory(publicKey); // using indexer

  let userData = new UserAccount(positions, orders, deposits, traderHistory, lpBalances, tokenBalances);
  
  return userData;
}


export async function getIndexerUserData(
  publicKey: PublicKey,
): Promise<UserAccount> {
  let positions = await fetchUserPositions(publicKey); // using indexer
  
  let orders = await fetchUserOrders(publicKey, positions); // using indexer

  let deposits = await fetchUserDeposits(publicKey); // using indexer

  let traderHistory = await fetchUserHistory(publicKey); // using indexer

  let userData = new UserAccount(positions, orders, deposits, traderHistory);
  
  return userData;
}
