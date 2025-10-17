import React, { FC, ReactNode } from 'react';
import { PositionAccount } from '@/lib/PositionAccount';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { formatNumberCommas } from '@/utils/formatters';
import { Side } from '@/lib/types';

interface MobileViewProps {
  position: PositionAccount;
  tokenIcon: ReactNode;
  tokenSymbol: string;
  leverage: string;
  profitAmount: number;
  profitPercentage: number;
  currentValue: number;
  price: number;
  currentPrice: number;
  liquidationPrice: string;
  sizeUsd: number;
  collateralUsd: number;
  onClose: (position: PositionAccount) => void;
  onShowCollateral: () => void;
}

export const MobilePositionView: FC<MobileViewProps> = ({
  position,
  tokenIcon,
  tokenSymbol,
  leverage,
  profitAmount,
  profitPercentage,
  currentValue,
  price,
  currentPrice,
  liquidationPrice,
  sizeUsd,
  collateralUsd,
  onClose,
  onShowCollateral
}) => {
  const { pnlSettings } = useSettingsStore();
  const profitColor = profitAmount > 0 ? 'text-green-400' : 
                      profitAmount < 0 ? 'text-red-400' : 
                      'text-white';
  const isLong = position.side === Side.Long;

  return (
    <div className="space-y-3">
      {/* Header - Token, Side, PnL */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 bg-[#0A0F14] rounded-lg flex items-center justify-center">
            {tokenIcon}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white">{tokenSymbol}</span>
            <span className="text-[10px] text-white/40">
              Opened {position.getTimestamp()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-md text-xs font-medium ${
            isLong ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
          }`}>
            {isLong ? 'LONG' : 'SHORT'} {leverage}x
          </div>
          <button 
            onClick={() => onClose(position)}
            className="p-1 rounded-md hover:bg-white/5"
          >
            <svg className="w-4 h-4 text-red-500" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {/* PnL Card */}
      <div className="bg-[#0A0F14] rounded-lg p-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-white/50">
            PNL {pnlSettings.pnlWithFees ? '(Inc. fees)' : '(Excl. fees)'}
          </span>
          <span className="text-xs text-white/50">Value</span>
        </div>
        <div className="flex items-center justify-between">
          <span className={`text-base font-semibold ${profitColor}`}>
            ${formatNumberCommas(Number(profitAmount.toFixed(2)))} ({profitPercentage.toFixed(2)}%)
          </span>
          <span className="text-sm font-medium text-white">
            ${formatNumberCommas(Number(currentValue.toFixed(2)))}
          </span>
        </div>
      </div>

      {/* Price Grid */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Entry Price</span>
          <span className="text-sm font-medium text-white">
            ${formatNumberCommas(Number(price.toFixed(2)))}
          </span>
        </div>
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Mark Price</span>
          <span className="text-sm font-medium text-white">
            ${formatNumberCommas(Number(currentPrice.toFixed(2)))}
          </span>
        </div>
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Liq. Price</span>
          <span className="text-sm font-medium text-yellow-500">
            ${formatNumberCommas(Number(liquidationPrice))}
          </span>
        </div>
      </div>

      {/* Size and Collateral Grid */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <span className="text-xs text-white/50 block mb-1">Size</span>
          <span className="text-sm font-medium text-white">
            ${formatNumberCommas(Number(sizeUsd.toFixed(2)))}
          </span>
        </div>
        <div className="bg-[#0A0F14] rounded-lg p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white/50">Collateral</span>
            <button 
              onClick={onShowCollateral}
              className="text-orange-500 hover:text-orange-400"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.66663 13.3332H5.33329L12.3333 6.33321C12.5084 6.15811 12.6473 5.95024 12.742 5.72147C12.8368 5.4927 12.8856 5.2475 12.8856 4.99988C12.8856 4.75225 12.8368 4.50706 12.742 4.27828C12.6473 4.04951 12.5084 3.84164 12.3333 3.66654C12.1582 3.49145 11.9503 3.35255 11.7216 3.25779C11.4928 3.16303 11.2476 3.11426 11 3.11426C10.7523 3.11426 10.5071 3.16303 10.2784 3.25779C10.0496 3.35255 9.84172 3.49145 9.66663 3.66654L2.66663 10.6665V13.3332Z" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 4.33325L11.6667 6.99992" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <span className="text-sm font-medium text-white">
            ${formatNumberCommas(Number(collateralUsd.toFixed(2)))}
          </span>
        </div>
      </div>
    </div>
  );
}; 