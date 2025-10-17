import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { IndexedDeposit } from '@/lib/types';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export interface DepositResponse {
  items: IndexedDeposit[];
  total: number;
  page: number;
  limit: number;
}

export async function GET(request: NextRequest) {
  // Get query parameters
  const searchParams = request.nextUrl.searchParams;
  const wallet = searchParams.get('wallet');
  const trader = searchParams.get('trader');
  const limit = searchParams.get('limit') || '50';
  const offset = searchParams.get('offset') || '0';
  const activeOnly = searchParams.get('activeOnly') === 'true';

  if (!wallet && !trader) {
    return NextResponse.json({ error: 'Either wallet or trader address is required' }, { status: 400 });
  }

  try {
    // Build the query
    let query = supabase
      .from('user_deposits')
      .select('*, trader_info:traders(*), withdraws:trader_withdraws(*)')
      .order('timestamp', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    // Apply filters
    if (wallet) {
      query = query.eq('owner', wallet);
    }
    
    if (trader) {
      query = query.eq('trader', trader);
    }
    
    if (activeOnly) {
      query = query.eq('isActive', true);
    }

    // Execute the query
    const { data, error } = await query;

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json({ error: 'Failed to fetch deposits' }, { status: 500 });
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('user_deposits')
      .select('*', { count: 'exact', head: true });
      
    if (wallet) {
      countQuery = countQuery.eq('owner', wallet);
    }
    
    if (trader) {
      countQuery = countQuery.eq('trader', trader);
    }
    
    if (activeOnly) {
      countQuery = countQuery.eq('isActive', true);
    }
    
    const { count: totalCount, error: countError } = await countQuery;

    if (countError) {
      console.error('Count query error:', countError);
    }

    // Format the data
    const formattedData: IndexedDeposit[] = data?.map(item => ({
      id: item.id,
      deposit: item.deposit,
      owner: item.owner,
      trader: item.trader,
      traderInfo: item.trader_info,
      copyPool: item.copyPool,
      depositAmount: parseFloat(item.depositAmount || '0'),
      depositAmountUsd: parseFloat(item.depositAmountUsd || '0'),
      lastProfitShare: parseFloat(item.lastProfitShare || '0'),
      lastUpdateTs: item.lastUpdateTs,
      highWaterMarkUsd: parseFloat(item.highWaterMarkUsd || '0'),
      timestamp: item.timestamp,
      isActive: item.isActive,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      withdraws: item.withdraws?.map((w: any) => ({
        withdraw: w.withdraw,
        withdrawAmount: parseFloat(w.withdrawAmount || '0'),
        withdrawAmountUsd: parseFloat(w.withdrawAmountUsd || '0'),
        timestamp: w.timestamp,
        lastProfitShare: parseFloat(w.lastProfitShare || '0'),
        lastUpdateTs: w.lastUpdateTs,
        highWaterMarkUsd: parseFloat(w.highWaterMarkUsd || '0')
      })) || []
    }));

    const response: DepositResponse = {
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