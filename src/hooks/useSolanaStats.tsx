'use client';

import { useState, useEffect } from 'react';
import { retryWithBackoff } from '@/utils/retrieveData';

interface SolanaStats {
  tps: number;
  nonVoteTps: number;
  samplePeriodSecs: number;
  slot: number;
}

export const useSolanaStats = () => {
  const [stats, setStats] = useState<SolanaStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await retryWithBackoff(() => fetch('/api/solana/stats'));
        if (!response.ok) {
          throw new Error('Failed to fetch stats');
        }
        const data = await response.json();
        setStats(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    
    // Refresh every minute
    const interval = setInterval(fetchStats, 60000);

    return () => clearInterval(interval);
  }, []);

  return { stats, loading, error };
}; 