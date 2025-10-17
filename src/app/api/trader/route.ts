import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function GET(request: NextRequest) {
  // Get query parameters
  const searchParams = request.nextUrl.searchParams;
  const wallet = searchParams.get('wallet');
  const limit = searchParams.get('limit') || '50';
  const offset = searchParams.get('offset') || '0';
  const sortBy = searchParams.get('sortBy') || 'totalProfitUsd';
  const sortOrder = searchParams.get('sortOrder') || 'desc';

  try {
    let query = supabase
      .from('trader_performance')
      .select('*')
      .order(sortBy, { ascending: sortOrder === 'asc' })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    // If wallet is provided, filter by trader owner
    if (wallet) {
      query = query.eq('trader_owner', wallet);
    }

    // Execute the query
    const { data, error } = await query;

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json({ error: 'Failed to fetch trader performance' }, { status: 500 });
    }

    // Get total count for pagination
    const { count: totalCount, error: countError } = await supabase
      .from('trader_performance')
      .select('*', { count: 'exact', head: true })
      .eq(wallet ? 'trader_owner' : 'trader', wallet || '');

    if (countError) {
      console.error('Count query error:', countError);
    }

    // Format the data
    const formattedData = data?.map(item => ({
      trader: item.trader,
      owner: item.trader_owner,
      copyPool: item.copyPool,
      totalFollowers: parseInt(item.totalFollowers || '0'),
      totalProfitUsd: parseFloat(item.totalProfitUsd || '0'),
      totalLossUsd: parseFloat(item.totalLossUsd || '0'),
      totalTrades: parseInt(item.totalTrades || '0'),
      totalWins: parseInt(item.totalWins || '0'),
      totalLosses: parseInt(item.totalLosses || '0'),
      createdOn: item.createdOn,
      currentFollowers: item.current_followers || 0,
      currentAumUsd: parseFloat(item.current_aum_usd || '0'),
      actualTotalTrades: item.actual_total_trades || 0,
      actualWinningTrades: item.actual_winning_trades || 0,
      actualLosingTrades: item.actual_losing_trades || 0,
      actualTotalProfitUsd: parseFloat(item.actual_total_profit_usd || '0'),
      actualTotalLossUsd: parseFloat(item.actual_total_loss_usd || '0'),
      winRate: item.win_rate || 0
    }));

    return NextResponse.json({
      items: formattedData || [],
      total: totalCount || 0,
      page: Math.floor(Number(offset) / Number(limit)) + 1,
      limit: Number(limit)
    });
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}