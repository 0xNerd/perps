export interface MarketData {
  symbol: string;
  price: number;
  high: number;
  low: number;
  percentageChange24h: number;
  volume24h: number;
}

export async function getMarketData(): Promise<Record<string, MarketData>> {
  try {
    const response = await fetch('/api/market');
    
    if (!response.ok) {
      throw new Error(`Market API returned ${response.status}`);
    }

    const marketData: MarketData[] = await response.json();
    // Convert array to record with symbol as key
    const marketRecord: Record<string, MarketData> = {};
    marketData.forEach((market) => {
      marketRecord[market.symbol] = market;
    });
    return marketRecord;
  } catch (error) {
    console.error('Failed to fetch market data:', error);
    throw error;
  }
}
