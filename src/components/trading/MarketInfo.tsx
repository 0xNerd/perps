'use client';

import { FC, useState, useRef, useEffect } from 'react';
import { useGlobalStore } from "@/stores/store";
import { formatNumberCommas } from '@/utils/formatters';

const InfoRow: FC<{
  label: string;
  value: string | React.ReactNode;
  tooltip?: React.ReactNode;
  isHighlight?: boolean;
}> = ({ label, value, tooltip, isHighlight }) => {
  const [tooltipPosition, setTooltipPosition] = useState<'top' | 'bottom'>('bottom');
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Check if tooltip would be cut off and adjust position
  const updateTooltipPosition = () => {
    if (!tooltipRef.current) return;
    
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const bottomSpace = viewportHeight - tooltipRect.bottom;
    
    setTooltipPosition(bottomSpace < 100 ? 'top' : 'bottom');
  };

  useEffect(() => {
    if (tooltip) {
      window.addEventListener('scroll', updateTooltipPosition);
      window.addEventListener('resize', updateTooltipPosition);
      
      return () => {
        window.removeEventListener('scroll', updateTooltipPosition);
        window.removeEventListener('resize', updateTooltipPosition);
      };
    }
  }, [tooltip]);

  return (
    <div className={`group flex items-center justify-between py-2 px-3 rounded-lg transition-colors
      ${isHighlight ? 'bg-orange-500/5 hover:bg-orange-500/10' : 'hover:bg-white/5'}`}>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">{label}</span>
        {tooltip && (
          <div className="relative group/tooltip">
            <svg className="w-3.5 h-3.5 text-gray-500 cursor-help" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-11v6h2v-6h-2zm0-4v2h2V7h-2z"/>
            </svg>
            <div 
              ref={tooltipRef}
              className={`absolute ${tooltipPosition === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'}
                left-0 w-48 p-2 bg-[#1E2C37] rounded-lg shadow-xl border border-white/10 
                text-xs opacity-0 invisible group-hover/tooltip:opacity-100 
                group-hover/tooltip:visible transition-all z-50`}
            >
              {tooltip}
            </div>
          </div>
        )}
      </div>
      <span className="text-xs font-medium text-white">{value}</span>
    </div>
  );
};

const MarketInfo: FC = () => {
  const priceParams = useGlobalStore((state) => state.priceParams);

  const totalFees = priceParams.fees ? 
    priceParams.fees.tradeFee + priceParams.fees.swapInFee + priceParams.fees.swapOutFee : 
    0;

  const swapFees = priceParams.fees ? 
    priceParams.fees.swapInFee + priceParams.fees.swapOutFee :
    0;

  return (
    <div className="flex flex-col divide-y divide-white/5 lg:px-3">
      {/* Position Parameters */}
      <div className="space-y-0.5 py-2">
        <InfoRow
          label="Collateral In"
          value={priceParams.collateralIn}
          isHighlight
        />
        <InfoRow
          label="Leverage"
          value={`${priceParams.leverage || 2}x`}
          isHighlight
        />
        <InfoRow
          label="Entry Price"
          value={priceParams.entryPrice ? `$${formatNumberCommas(Number(priceParams.entryPrice))}` : '--'}
        />
        <InfoRow
          label="Liquidation"
          value={
            <span className={priceParams.liquidationPrice ? 'text-red-400' : ''}>
              {priceParams.liquidationPrice ? `$${formatNumberCommas(Number(priceParams.liquidationPrice))}` : '--'}
            </span>
          }
        />
      </div>

      {/* Market Parameters */}
      <div className="space-y-0.5 py-2">
        <InfoRow
          label="Fees"
          value={totalFees ? `$${formatNumberCommas(totalFees)}` : '--'}
          tooltip={
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Entry Fee</span>
                <span>${formatNumberCommas(priceParams.fees?.tradeFee || 0)}</span>
              </div>
              {swapFees > 0 && (
                <div className="flex justify-between">
                  <span>Swap Fee</span>
                  <span>${formatNumberCommas(swapFees)}</span>
                </div>
              )}
            </div>
          }
        />
        <InfoRow
          label="Borrow Rate"
          value={priceParams.hourlyBorrowRate ? `${priceParams.hourlyBorrowRate.toFixed(5)}% / 1h` : '--'}
        />
        <InfoRow
          label="Liquidity"
          value={priceParams.limits ? `$${formatNumberCommas(priceParams.limits.liquidity)}` : '--'}
          tooltip={
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Max Limit</span>
                <span>{formatNumberCommas(priceParams.limits?.liquidity || 0)} {priceParams.payToken}</span>
              </div>
              <div className="flex justify-between">
                <span>Current Usage</span>
                <span>{formatNumberCommas(priceParams.limits?.current || 0)} {priceParams.payToken}</span>
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default MarketInfo;