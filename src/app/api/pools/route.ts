import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function GET() {
  try {
    // Get current time and time 7 days ago
    const now = new Date();

    // Fetch pool accounts
    const { data: poolAccounts, error: poolError } = await supabase
      .from('pool_accounts')
      .select('*');

    if (poolError) {
      console.error('Error fetching pool accounts:', poolError);
      return NextResponse.json({ error: 'Failed to fetch pools' }, { status: 500 });
    }

    return NextResponse.json({
      data: poolAccounts
    });

  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}