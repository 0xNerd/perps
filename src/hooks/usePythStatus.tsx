import { useState, useEffect } from 'react';
import { POOL_CONFIG } from '@/utils/constants';
import { usePythFeed } from '@/hooks/usePythFeed';

interface PythStatusState {
  status: 'Up' | 'Down' | 'Loading';
  loading: boolean;
  error: string | null;
}

export const usePythStatus = () => {
  const [state, setState] = useState<PythStatusState>({
    status: 'Loading',
    loading: true,
    error: null,
  });
  
  // Get a reference price feed to check Pyth status
  // Using the first available price feed from pool configs
  const referencePriceId = POOL_CONFIG.tokens[0]?.pythId;
  const { status: pythFeedStatus } = usePythFeed(referencePriceId);
  
  useEffect(() => {
    // Map the feed status to our status format
    if (pythFeedStatus === 'connected') {
      setState({
        status: 'Up',
        loading: false,
        error: null,
      });
    } else if (pythFeedStatus === 'error') {
      setState({
        status: 'Down',
        loading: false,
        error: 'Failed to connect to Pyth price feed',
      });
    } else if (pythFeedStatus === 'connecting') {
      setState({
        status: 'Loading',
        loading: true,
        error: null,
      });
    }
  }, [pythFeedStatus]);

  return state;
}; 