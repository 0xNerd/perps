import { useState, useEffect } from 'react';
import { TokenE } from '@/lib/Token';
import { usePythFeed } from './usePythFeed';
import { POOL_CONFIG } from '@/utils/constants';

export const usePythPrices = () => {
  const [prices, setPrices] = useState<Map<TokenE, number>>(new Map());

  // Create a feed for each token
  const pythFeeds = POOL_CONFIG.tokens.map(token => ({
    token: token.symbol as TokenE,
    ...usePythFeed(token.pythId)
  }));

  useEffect(() => {
    const newPrices = new Map<TokenE, number>();
    
    pythFeeds.forEach(feed => {
      if (feed.price && feed.status === 'connected') {
        const priceValue = Number(feed.price.price) * Math.pow(10, feed.price.expo);
        newPrices.set(feed.token, priceValue);
      }
    });

    if (newPrices.size > 0) {
      setPrices(newPrices);
    }
  }, [
    // Create a stable dependency array by stringifying the relevant data
    JSON.stringify(pythFeeds.map(feed => ({
      token: feed.token,
      price: feed.price,
      status: feed.status
    })))
  ]);

  const allConnected = pythFeeds.every(feed => feed.status === 'connected');
  const anyError = pythFeeds.some(feed => feed.status === 'error');
  return {
    prices,
    isLoading: !allConnected,
    hasError: anyError
  };
}; 