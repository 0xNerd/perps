import { useState, useEffect } from 'react';

interface RpcLatencyState {
  latency: number | null;
  loading: boolean;
  error: string | null;
}

export const useRpcLatency = (rpcUrl: string) => {
  const [state, setState] = useState<RpcLatencyState>({
    latency: null,
    loading: true,
    error: null,
  });

  const measureLatency = async () => {
    try {
      const start = performance.now();
      
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getHealth',
        }),
      });

      if (!response.ok) {
        throw new Error('RPC health check failed');
      }

      const end = performance.now();
      const latency = Math.round(end - start);

      setState({
        latency,
        loading: false,
        error: null,
      });
    } catch (err) {
      setState({
        latency: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to measure latency',
      });
    }
  };

  useEffect(() => {
    measureLatency();
    
    // Measure latency every 10 seconds
    const interval = setInterval(measureLatency, 10000);

    return () => clearInterval(interval);
  }, [rpcUrl]);

  return state;
};