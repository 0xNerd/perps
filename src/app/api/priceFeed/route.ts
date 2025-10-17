import { NextResponse, NextRequest } from 'next/server';

export type Bar = {
  o: number;  // open
  h: number;  // high
  l: number;  // low
  c: number;  // close
  v: number;  // volume
  t: number;  // timestamp
};

export type PriceFeedResponse = {
  s: string;  // status ('ok' or 'error')
  bars?: Bar[];
  errmsg?: string;
};

export const runtime = 'edge'; // Use edge runtime for better performance
export const dynamic = 'force-dynamic';

const PYTH_BASE_URL = 'https://benchmarks.pyth.network/v1/shims/tradingview';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || '15';  // Convert time types to resolutions
    const pair = searchParams.get('pair');
    const time_from = searchParams.get('time_from');
    const time_to = searchParams.get('time_to');
    
    if (!pair) {
      return NextResponse.json({ error: 'pair is required' }, { status: 400 });
    }


    // Convert time types to TradingView resolutions
    const resolution = type.replace('m', '').replace('h', '60').replace('d', '1D');

    const pythUrl = `${PYTH_BASE_URL}/history?` +
      `symbol=${pair}&` +
      `resolution=${resolution}&` +
      `from=${time_from}&` +
      `to=${time_to}`;

    console.log('Pyth API URL:', pythUrl);

    const response = await fetch(pythUrl, {
      headers: {
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=59',
      },
    });

    if (!response.ok) {
      throw new Error(`Pyth API returned ${response.status}`);
    }

    const pythData = await response.json();
    
    if (pythData.s !== 'ok') {
      throw new Error(pythData.errmsg || 'Failed to fetch price data');
    }

    // Transform Pyth data to match our expected format
    const bars: Bar[] = pythData.t.map((timestamp: number, index: number) => ({
      t: timestamp * 1000, // Convert to milliseconds
      o: pythData.o[index],
      h: pythData.h[index],
      l: pythData.l[index],
      c: pythData.c[index],
      v: pythData.v?.[index] || 0,
    }));

    return NextResponse.json({ bars });
  } catch (error) {
    console.error('Price feed error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch price data' },
      { status: 500 }
    );
  }
}
