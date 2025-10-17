import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY! // This is the service_role secret
);

export async function GET(request: NextRequest) {
  // Get query parameters
  const searchParams = request.nextUrl.searchParams;
  const wallet = searchParams.get('wallet');
  const limit = searchParams.get('limit') || '50';
  const offset = searchParams.get('offset') || '0';
  const type = searchParams.get('type') || 'open';
  const period = searchParams.get('period');
  const mint = searchParams.get('mint');
  const isActive = searchParams.get('isActive') || 'true';

  if (!wallet) {
    return NextResponse.json({ error: 'Wallet address is required' }, { status: 400 });
  }

  try {
    // Build the query
    let query = supabase
      .from('position_events')
      .select('*')
      .eq('owner', wallet)
      .order('timestamp', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    // Apply filters if provided
    if (type && type !== 'all') {
      query = query.eq('eventType', type);
    }

    if (mint && mint !== 'all') {
      query = query.eq('mint', mint);
    }

    if (isActive && isActive !== 'all') {
      query = query.eq('isActive', isActive === 'true');
    }

    if (period && period !== 'all') {
      const now = new Date();
      let startDate: Date;

      switch (period) {
        case '24h':
          startDate = new Date(now.setHours(now.getHours() - 24));
          break;
        case '7d':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case '30d':
          startDate = new Date(now.setDate(now.getDate() - 30));
          break;
        case '90d':
          startDate = new Date(now.setDate(now.getDate() - 90));
          break;
        default:
          startDate = new Date(0); // All time
      }

      query = query.gte('timestamp', startDate.toISOString());
    }

    // Execute the query
    const { data, error } = await query;

    if (error) {
      console.error('Supabase query error:', error);
      return NextResponse.json({ error: 'Failed to fetch position history' }, { status: 500 });
    }

    // Get total count for pagination
    const { count: totalCount, error: countError } = await supabase
      .from('position_events')
      .select('*', { count: 'exact', head: true })
      .eq('owner', wallet);

    if (countError) {
      console.error('Count query error:', countError);
    }

    // Format the data to match the frontend expectations
    const formattedData = data?.map(item => {
      // Determine if this is an entry or exit price
      const isEntryPrice = ['open', 'limit'].includes(item.eventType);
      const isExitPrice = ['close'].includes(item.eventType);
      const isTriggerPrice = ['stopLoss', 'takeProfit'].includes(item.eventType);
      
      return {
        id: item.id,
        eventType: item.eventType,
        owner: item.owner,
        pool: item.pool,
        position: item.position,
        token: item.mint, // Using mint as token
        timestamp: item.timestamp,
        side: item.side,
        size: parseFloat(item.size || '0'),
        sizeUsd: parseFloat(item.sizeUsd || '0'),
        price: parseFloat(item.price || '0'),
        entryPrice: isEntryPrice ? parseFloat(item.price || '0') : undefined,
        exitPrice: isExitPrice ? parseFloat(item.price || '0') : undefined,
        triggerPrice: isTriggerPrice || item.triggerPrice ? parseFloat(item.triggerPrice || '0') : undefined,
        profitUsd: item.profitUsd ? parseFloat(item.profitUsd) : undefined,
        lossUsd: item.lossUsd ? parseFloat(item.lossUsd) : undefined,
        collateralUsd: parseFloat(item.collateralUsd || '0'),
        collateral: parseFloat(item.collateral || '0'),
        fee: parseFloat(item.fee || '0'),
        txId: item.transactionSignature,
        counter: item.counter || undefined,
        isStopLoss: item.isStopLoss,
        isActive: item.isActive,
      };
    });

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