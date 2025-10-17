// app/api/pool-performance/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const pool = searchParams.get('pool');
  const days = searchParams.get('days') || '7';

  if (!pool) {
    return NextResponse.json({ error: 'Pool address is required' }, { status: 400 });
  }

  try {
    // Get the latest snapshot
    const { data: latestSnapshot, error: snapshotError } = await supabase
      .from('pool_performance_snapshots')
      .select('*')
      .eq('pool', pool)
      .order('snapshot_time', { ascending: false })
      .limit(1)
      .single();

    if (snapshotError) {
      console.error('Error fetching latest snapshot:', snapshotError);
      return NextResponse.json({ error: 'Failed to fetch pool performance' }, { status: 500 });
    }

    // Calculate 7-day APY using the SQL function
    const { data: apyData, error: apyError } = await supabase.rpc('calculate_pool_apy', {
      pool_address: pool,
      days_back: parseInt(days)
    });

    if (apyError) {
      console.error('Error calculating APY:', apyError);
      return NextResponse.json({ error: 'Failed to calculate APY' }, { status: 500 });
    }

    // Format the response
    const response = {
      pool,
      apy: apyData * 100, // Convert to percentage
      totalValueUsd: latestSnapshot?.total_value_usd || '0',
      hourlyMetrics: {
        fees: latestSnapshot?.hourly_fees_usd || '0',
        profits: latestSnapshot?.hourly_profits_usd || '0',
        losses: latestSnapshot?.hourly_losses_usd || '0',
        netPnl: latestSnapshot?.net_hourly_pnl || '0',
        volume: latestSnapshot?.volume_usd || '0',
        completedTrades: latestSnapshot?.completed_trades || 0
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}