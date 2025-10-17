'use client';

import { FC, memo, useEffect, useRef, useState } from 'react';
import type { OracleUI } from '@/lib/types';
import { formatNumberCommas } from '@/utils/formatters';
import { useGlobalStore } from '@/stores/store';
import { formatVolume } from '@/utils/utils';

interface Props {
  oraclePrice: OracleUI;
}

const PriceComponent: FC<Props> = memo(({ oraclePrice }) => {
  const marketData = useGlobalStore((state) => state.marketData);
  const [priceColor, setPriceColor] = useState<'text-white' | 'text-green-400' | 'text-red-400'>('text-white');
  const prevPriceRef = useRef<number>(0);

  useEffect(() => {
    if (!oraclePrice) return;

    const currentPrice = parseFloat(oraclePrice.price) * Math.pow(10, oraclePrice.expo);
    const prevPrice = prevPriceRef.current;

    if (currentPrice > prevPrice) {
      setPriceColor('text-green-400');
    } else if (currentPrice < prevPrice) {
      setPriceColor('text-red-400');
    }

    const timeout = setTimeout(() => setPriceColor('text-white'), 1000);
    prevPriceRef.current = currentPrice;
    return () => clearTimeout(timeout);
  }, [oraclePrice]);

  if (!oraclePrice) {
    return (
      <div className="flex w-full h-full lg:h-[65px] items-center justify-between px-4 bg-[#131B24] border-b border-white/5 ">
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
          <span className="text-xs text-white/40">Price</span>
          <span className="font-mono text-base sm:text-lg font-semibold text-white/60">
            $-.--
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
          <span className="text-xs text-white/40">24h Vol</span>
          <span className="font-mono text-base sm:text-lg font-semibold text-white/60">
            $-.--
          </span>
        </div>
      </div>
    );
  }

  const formattedPrice = (parseFloat(oraclePrice.price) * Math.pow(10, oraclePrice.expo)).toFixed(2);

  return (
    <div className="flex w-full h-full lg:h-[65px] items-center justify-between px-4 bg-[#131B24] py-2 lg:py-0 rounded-xl lg:rounded-none border-b border-white/5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>
          <span className="text-xs font-medium text-white/40">Price</span>
        </div>
        <span className={`font-mono text-base sm:text-lg font-semibold transition-colors duration-200 ${priceColor}`}>
          ${formatNumberCommas(Number(formattedPrice))}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-3 text-right sm:text-left">
        <span className="text-xs font-medium text-white/40">24h Vol</span>
        <span className="font-mono text-base sm:text-lg font-semibold text-white">
          {formatVolume(marketData?.BTC?.volume24h || 0)}
        </span>
      </div>
    </div>
  );
});

PriceComponent.displayName = 'PriceComponent';

export default PriceComponent;
