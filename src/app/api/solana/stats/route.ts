import { NextResponse } from 'next/server';

interface PerfSample {
  numSlots: number;
  numTransactions: number;
  numNonVoteTransactions: number;
  samplePeriodSecs: number;
  slot: number;
}

interface RpcResponse {
  jsonrpc: string;
  result: PerfSample[];
  id: number;
}

export async function GET() {
  try {
    const response = await fetch(process.env.RPC_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getRecentPerformanceSamples',
        params: [1], // Get the most recent sample
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Solana stats');
    }

    const data: RpcResponse = await response.json();
    
    if (!data.result || data.result.length === 0) {
      throw new Error('No performance samples available');
    }

    const latestSample = data.result[0];
    const tps = latestSample.numTransactions / latestSample.samplePeriodSecs;
    const nonVoteTps = latestSample.numNonVoteTransactions / latestSample.samplePeriodSecs;

    return NextResponse.json({
      tps: Math.round(tps * 100) / 100, // Round to 2 decimal places
      nonVoteTps: Math.round(nonVoteTps * 100) / 100,
      samplePeriodSecs: latestSample.samplePeriodSecs,
      slot: latestSample.slot,
    });

  } catch (error) {
    console.error('Error fetching Solana stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Solana stats' },
      { status: 500 }
    );
  }
}