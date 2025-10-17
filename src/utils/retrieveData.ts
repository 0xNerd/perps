import { getTokenAddress, TokenE } from "@/lib/Token";
import { getAssociatedTokenAddress } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";

import { PositionAccount } from "@/lib/PositionAccount";
import { OrderAccount } from "@/lib/OrderAccount";
import { DepositAccount } from "@/lib/DepositAccount";
import { fetchIndexedDeposits, fetchIndexedHistory, fetchIndexedOrders, fetchIndexedPositions, fetchIndexedTraders } from "@/hooks/storeHelpers/fetchIndexed";
import { HistoryAccount } from "@/lib/HistoryAccount";
import { EventTypes, IndexedDeposit, IndexedEvent, TraderPerformance } from "@/lib/types";
import { TraderAccount } from "@/lib/TraderAccount";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  retries = 5,
  delay = 4000,
  backoffFactor = 3
): Promise<T> {
  let currentTry = 0;
  let currentDelay = delay;

  while (currentTry < retries) {
    try {
      return await operation();
    } catch (error: any) {
      currentTry++;
      
      // If we've run out of retries, throw the error
      if (currentTry === retries) {
        throw error;
      }

      // If it's a rate limit error, wait and retry
      if (error?.message?.includes('429') || error?.message?.includes('exceeded limit')) {
        console.warn(`Rate limited, retrying in ${currentDelay}ms...`);
        await sleep(currentDelay);
        currentDelay *= backoffFactor;
        continue;
      }

      // For other errors, throw immediately
      throw error;
    }
  }

  throw new Error('Max retries reached');
}

export async function fetchUserPositions(
  publicKey: PublicKey,
): Promise<PositionAccount[]> {
  const positions = await fetchIndexedPositions(publicKey);

  if (positions && typeof positions === 'object' && 'items' in positions && Array.isArray(positions.items)) {
    return positions.items
      .map((position: IndexedEvent) => new PositionAccount(position));
  }

  return [];
}

export async function fetchUserHistory(
  publicKey: PublicKey,
): Promise<HistoryAccount[]> {
  const response = await fetchIndexedHistory(publicKey);

  // Check if response is an object with items property
  if (response && typeof response === 'object' && 'items' in response && Array.isArray(response.items)) {
    return response.items.map((item: IndexedEvent) => new HistoryAccount(item));
  }


  return [];
}

export async function fetchUserOrders(
  publicKey: PublicKey,
  positions?: PositionAccount[]
): Promise<OrderAccount[]> {
  const orders = await fetchIndexedOrders(publicKey);
  if (orders && typeof orders === 'object' && 'items' in orders && Array.isArray(orders.items)) {
    return orders.items
      .map((order: IndexedEvent) => new OrderAccount(order, positions));
  }

  return [];
}

export async function fetchAllTraders(): Promise<Record<string, TraderAccount>> {
  const response = await fetchIndexedTraders();
  if (response && typeof response === 'object' && 'items' in response && Array.isArray(response.items)) {
    return response.items.reduce((acc: Record<string, TraderAccount>, item: TraderPerformance) => {
      acc[item.owner] = new TraderAccount(item);
      return acc;
    }, {});
  }
  return {};
}

export async function fetchUserDeposits(
  publicKey: PublicKey,
): Promise<DepositAccount[]> {
  const response = await fetchIndexedDeposits(publicKey);

  // filter out deposits that are not active
  if (response && typeof response === 'object' && 'items' in response && Array.isArray(response.items)) {
    return response.items.filter((item: IndexedDeposit) => item.isActive).map((item: IndexedDeposit) => new DepositAccount(item));
  }
  return [];
}

export async function checkIfAccountExists(
  account: PublicKey,
  connection: Connection
): Promise<boolean> {
  try {
    const bal = await retryWithBackoff(() => connection.getBalance(account));
    return bal > 0;
  } catch (error) {
    console.error('Failed to check account existence:', error);
    return false; // Assume account doesn't exist on error
  }
}

export async function fetchTokenBalance(
  payToken: TokenE,
  publicKey: PublicKey,
  connection: Connection
): Promise<number> {
  
  // Check if payToken is null or undefined
  if (payToken == null) {
    console.warn("Received null or undefined token, returning 0 balance");
    return 0;
  }
  
  try {
    const tokenATA = await getAssociatedTokenAddress(
      new PublicKey(getTokenAddress(payToken)),
      publicKey
    );
    let balance = 0;

    if (await checkIfAccountExists(tokenATA, connection)) {
      const tokenBalance = await retryWithBackoff(() => 
        connection.getTokenAccountBalance(tokenATA)
      );
      balance = tokenBalance.value.uiAmount!;
    }

    return balance;
  } catch (error) {
    console.error(`Error fetching balance for token ${payToken}:`, error);
    return 0;
  }
}

export async function fetchLPBalance(
  address: PublicKey,
  publicKey: PublicKey,
  connection: Connection
): Promise<number> {
  try {
    const lpTokenAccount = await getAssociatedTokenAddress(address, publicKey);
    if (!(await checkIfAccountExists(lpTokenAccount, connection))) {
      return 0;
    }
    
    const balance = await retryWithBackoff(() => 
      connection.getTokenAccountBalance(lpTokenAccount)
    );
    return balance.value.uiAmount!;
  } catch (error) {
    console.error('Error fetching LP balance:', error);
    return 0;
  }
}
