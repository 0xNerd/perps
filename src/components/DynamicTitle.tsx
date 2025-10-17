'use client';

import { useEffect } from 'react';
import { usePythFeed } from '@/hooks/usePythFeed';
import { useGlobalStore } from '@/stores/store'; // You'll need to create this

import { formatPrice } from '@/utils/formatters';
import { POOL_CONFIG } from '@/utils/constants';

export function DynamicTitle() {
  const { activePair } = useGlobalStore();
  const { price } = usePythFeed(POOL_CONFIG.getPythId(activePair));

  useEffect(() => {
    if (price) {
      const rawPrice = Number(price.price) * Math.pow(10, price.expo);
      const formattedPrice = formatPrice(rawPrice);
      const symbol = POOL_CONFIG.getPythTicker(activePair) || '';
      const cleanSymbol = symbol.replace('Crypto.', '');
      document.title = `$${formattedPrice} | ${cleanSymbol} | Perps`;
    }
  }, [price, activePair]);

  return null;
} 