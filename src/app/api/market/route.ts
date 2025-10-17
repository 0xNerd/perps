import { NextResponse } from 'next/server';

interface CoinGeckoMarketResponse {
    symbol: string;
    current_price: number; 
    high_24h: number;
    low_24h: number;
    price_change_percentage_24h: number;
}

interface CoinGeckoDerivativesResponse {
    market: string;
    symbol: string;
    price_percentage_change_24h: number;
    volume_24h: number;
}

interface SimplifiedMarketResponse {
    symbol: string;
    price: number;
    high: number;
    low: number;
    percentageChange24h: number;
    volume24h: number;
}

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Fetch both endpoints in parallel
    const [marketResponse, derivativesResponse] = await Promise.all([
      fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin%2C",
        {
          headers: {
            'accept': 'application/json',
            'x-cg-demo-api-key': process.env.COINGECKO_API_KEY || ''
          }
        }
      ),
      fetch(
        "https://api.coingecko.com/api/v3/derivatives",
        {
          headers: {
            'accept': 'application/json',
            'x-cg-demo-api-key': process.env.COINGECKO_API_KEY || ''
          }
        }
      )
    ]);

    if (!marketResponse.ok || !derivativesResponse.ok) {
      throw new Error(`CoinGecko API returned ${marketResponse.status} or ${derivativesResponse.status}`);
    }

    const marketData: CoinGeckoMarketResponse[] = await marketResponse.json();
    const derivativesData: CoinGeckoDerivativesResponse[] = await derivativesResponse.json();

    // Find the Bybit BTC futures data
    const btcFutures = derivativesData.find(
      item => item.market === "Bybit (Futures)" && item.symbol === "BTCUSD"
    );
    
    // Transform the data to match the desired format
    const simplifiedData: SimplifiedMarketResponse[] = marketData.map(coin => {
      const isbtc = coin.symbol.toUpperCase() === 'BTC';
      return {
        symbol: coin.symbol.toUpperCase(),
        price: coin.current_price,
        high: coin.high_24h,
        low: coin.low_24h,
        // Use Bybit futures data for BTC, otherwise use regular market data
        percentageChange24h: isbtc && btcFutures 
          ? btcFutures.price_percentage_change_24h 
          : coin.price_change_percentage_24h,
        volume24h: isbtc && btcFutures 
          ? btcFutures.volume_24h 
          : 0 // You might want to add volume from the markets endpoint for other coins
      };
    });

    return NextResponse.json(simplifiedData);
  } catch (error) {
    console.error('Token info error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch token info' },
      { status: 500 }
    );
  }
}