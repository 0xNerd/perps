
import { PublicKey } from '@solana/web3.js';
import { IndexedCustody, IndexedDeposit, IndexedEvent, IndexedPool, TraderPerformance } from '@/lib/types';
import { formatNumber } from '@/utils/formatters';

export async function fetchIndexedPositions(publicKey: PublicKey): Promise<IndexedEvent[]> {
  try {
    const queryParams = new URLSearchParams({
      wallet: publicKey.toString(),
      limit: '50',  // Default limit
      offset: '0',
      isActive: 'true'
    });
    
    const response = await fetch(`/api/positions?${queryParams.toString()}`);

    if (!response.ok) {
      console.error('Failed to fetch trader positions:', response.statusText);
      return [];
    }
    
    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error fetching trader history:', error);
    return [];
  }
}

export async function fetchIndexedOrders(publicKey: PublicKey): Promise<IndexedEvent[]> {
  try {
    const queryParams = new URLSearchParams({
      wallet: publicKey.toString(),
      limit: '50',  // Default limit
      offset: '0',
      isActive: 'true'
    });
    
    const response = await fetch(`/api/orders?${queryParams.toString()}`);

    if (!response.ok) {
      console.error('Failed to fetch trader orders:', response.statusText);
      return [];
    }
    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error fetching trader orders:', error);
    return [];
  }
}

export async function fetchIndexedHistory(publicKey: PublicKey): Promise<IndexedEvent[]> {
  try {
    const queryParams = new URLSearchParams({
      wallet: publicKey.toString(),
      limit: '50',  // Default limit
      offset: '0',
    });
    
    const response = await fetch(`/api/history?${queryParams.toString()}`);

    if (!response.ok) {
      console.error('Failed to fetch trader history:', response.statusText);
      return [];
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching trader history:', error);
    return [];
  }
}

export async function fetchIndexedTraderData(publicKey: PublicKey): Promise<TraderPerformance[]> {
  try {
    const queryParams = new URLSearchParams({
      wallet: publicKey.toString(),
      limit: '50',  // Default limit
      offset: '0'
    });

    const response = await fetch(`/api/trader?${queryParams.toString()}`);

    if (!response.ok) {
      console.error('Failed to fetch trader data:', response.statusText);
      return [];
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching trader data:', error);
    return [];
  }
}

export async function fetchIndexedTraders(): Promise<TraderPerformance[]> {
  try {
    const queryParams = new URLSearchParams({
      limit: '50',  // Default limit
      offset: '0'
    });

    const response = await fetch(`/api/traders?${queryParams.toString()}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching trader data:', error);
    return [];
  }
}

export async function fetchIndexedDeposits(publicKey: PublicKey): Promise<IndexedDeposit[]> {
  try {
    const queryParams = new URLSearchParams({
      wallet: publicKey.toString(),
      limit: '50',  // Default limit
      offset: '0'
    });

    const response = await fetch(`/api/deposits?${queryParams.toString()}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching deposits:', error);
    return [];
  }
}

export async function fetchApy(poolAddress: string) {
  const response = await fetch(`/api/performance?pool=${poolAddress}`);
  const data = await response.json();
    
  if (data.error) {
    throw new Error(data.error);
  }

  return {
    apy: data.apy.toFixed(2) + '%', // Format as percentage with 2 decimal places
    totalValue: formatNumber(data.totalValueUsd),
    hourlyMetrics: {
      fees: formatNumber(data.hourlyMetrics.fees),
      profits: formatNumber(data.hourlyMetrics.profits),
      losses: formatNumber(data.hourlyMetrics.losses),
      netPnl: formatNumber(data.hourlyMetrics.netPnl),
      volume: formatNumber(data.hourlyMetrics.volume),
      completedTrades: data.hourlyMetrics.completedTrades
    }
  }
}

export async function fetchIndexedCustodies(): Promise<IndexedCustody[]> {
  const response = await fetch('/api/custodies');
  const data = await response.json();
  return data.data;
}

export async function fetchIndexedPools(): Promise<IndexedPool[]> {
  const response = await fetch('/api/pools');
  const data = await response.json();
  return data.data;
}