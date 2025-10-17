// app/api/traders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { TraderPerformance } from '@/lib/types';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function GET(request: NextRequest) {
  // Get query parameters
  const searchParams = request.nextUrl.searchParams;
  const limit = searchParams.get('limit') || '50';
  const offset = searchParams.get('offset') || '0';
  const sortBy = searchParams.get('sortBy') || 'totalProfitUsd';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  const minTrades = searchParams.get('minTrades') || '0';
  const minFollowers = searchParams.get('minFollowers') || '0';
  const minAum = searchParams.get('minAum') || '0';

  try {
    // Build the query
    let query = supabase
      .from('trader_performance')
      .select('*')
      .gte('totalTrades', minTrades)
      .gte('"currentFollowers"', minFollowers)
      .gte('"currentAumUsd"', minAum)
      .order(sortBy, { ascending: sortOrder === 'asc' })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    // Execute the query
    const { data, error } = await query;

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json({ error: 'Failed to fetch traders' }, { status: 500 });
    }

    // Get total count for pagination
    const { count: totalCount, error: countError } = await supabase
      .from('trader_performance')
      .select('*', { count: 'exact', head: true })
      .gte('totalTrades', minTrades)
      .gte('"currentFollowers"', minFollowers)
      .gte('"currentAumUsd"', minAum);

    if (countError) {
      console.error('Count query error:', countError);
    }

    // Format the data
    const formattedData: TraderPerformance[] = data?.map(item => ({
      trader: item.trader,
      owner: item.owner,
      copyPool: item.copyPool,
      totalTrades: parseInt(item.totalTrades || '0'),
      totalWins: parseInt(item.totalWins || '0'),
      totalLosses: parseInt(item.totalLosses || '0'),
      totalProfitUsd: parseFloat(item.totalProfitUsd || '0'),
      totalLossUsd: parseFloat(item.totalLossUsd || '0'),
      createdOn: item.createdOn,
      isActive: item.isActive,
      currentFollowers: parseInt(item.currentFollowers || '0'),
      currentAumUsd: parseFloat(item.currentAumUsd || '0'),
      winRate: item.totalTrades > 0 
        ? (parseInt(item.totalWins || '0') / parseInt(item.totalTrades || '1')) * 100 
        : 0
    }));

    const response = {
      items: formattedData || [],
      total: totalCount || 0,
      page: Math.floor(Number(offset) / Number(limit)) + 1,
      limit: Number(limit)
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}