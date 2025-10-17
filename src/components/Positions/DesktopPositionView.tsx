import { PositionAccount } from "@/lib/PositionAccount";
import { FC } from "react";
import { formatNumber } from "@/utils/formatters";
import { Side } from "@/lib/types";

interface DesktopViewProps {
  position: PositionAccount;
  price: number;
  currentPrice: number;
  sizeUsd: number;
  collateralUsd: number;
  liquidationPrice: string;
  leverage: string;
  profitAmount: number;
  profitPercentage: number;
  currentValue: number;
  tokenIcon: React.ReactNode;
  tokenSymbol: string;
  takeProfit: number | null;
  stopLoss: number | null;
  onClose: (position: PositionAccount) => void;
  onShowCollateral: () => void;
  onToggleTPSL: (positionAddress: string) => void;
}

export const DesktopPositionView: FC<DesktopViewProps> = ({
  position,
  price = 0,
  currentPrice = 0,
  sizeUsd = 0,
  collateralUsd = 0,
  liquidationPrice = "0",
  leverage = "0",
  profitAmount = 0,
  profitPercentage = 0,
  currentValue = 0,
  tokenIcon,
  tokenSymbol = "",
  takeProfit,
  stopLoss,
  onClose,
  onShowCollateral,
  onToggleTPSL,
}) => {
  const isLong = position.side === Side.Long;
  const profitColor = profitAmount > 0 ? 'text-green-400' : profitAmount < 0 ? 'text-red-400' : 'text-white';
  const sideColor = isLong ? 'text-green-400' : 'text-red-400';
  const sideBg = isLong ? 'bg-green-500/20' : 'bg-red-500/20';

  return (
    <div className="hidden 2xl:flex w-full items-center border-b border-[#1C2631] bg-[#131B24] hover:bg-[#1C2631] transition-colors duration-200 px-2 py-4">
      {/* Position Type and Token */}
      <div className="flex items-center space-x-3 w-[13%]">
        <div className="flex items-center space-x-2">
          <div className="h-6 w-6">
            {tokenIcon}
          </div>
          <span className="text-sm font-semibold text-white">{position.token}</span>
        </div>
        <div className={`flex items-center justify-center rounded-full px-2 py-0.5 ${sideBg}`}>
          <span className={`text-xs font-semibold ${sideColor}`}>
            {isLong ? 'LONG' : 'SHORT'} {leverage}x
          </span>
        </div>
      </div>

      {/* PNL Section */}
      <div className="flex flex-col w-[15%]">
        <div className="flex items-center space-x-2">
          <span className={`text-sm font-semibold ${profitColor}`}>
            ${formatNumber(profitAmount)}
          </span>
          <span className={`text-xs ${profitColor}`}>
            ({formatNumber(profitPercentage)}%)
          </span>   
        </div>
      </div>

      {/* Size and Value */}
      <div className="flex flex-col w-[15%]">
        <div className="flex items-center space-x-1">
          <span className="text-sm font-medium text-white">
            ${formatNumber(sizeUsd)}
          </span>
          <span className="text-gray-400">/</span>
          <span className="text-sm font-medium text-white">
            ${formatNumber(currentValue)}
          </span>
        </div>
      </div>

      {/* Entry/Mark Price */}
      <div className="flex flex-col w-[15%]">
        <div className="flex items-center space-x-1">
          <span className="text-sm font-medium text-white">
            ${formatNumber(price)}
          </span>
          <span className="text-gray-400">/</span>
          <span className="text-sm font-medium text-white">
            ${formatNumber(currentPrice)}
          </span>
        </div>
      </div>

      {/* Liquidation Price */}
      <div className="flex flex-col w-[12%]">
        <span className="text-sm font-medium text-yellow-500">
          ${formatNumber(Number(liquidationPrice))}
        </span>
      </div>

      {/* Collateral */}
      <div className="flex flex-col w-[10%]">
        <div className="flex items-center space-x-1">
          <span className="text-sm font-medium text-white">
            ${formatNumber(collateralUsd)}
          </span>
          <button 
            onClick={onShowCollateral}
            className="text-[#FF9C50] hover:text-[#FF9C50]/80 transition-colors ml-1"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g clipPath="url(#clip0_544_4793)">
                <path d="M2.66663 13.3332H5.33329L12.3333 6.33321C12.5084 6.15811 12.6473 5.95024 12.742 5.72147C12.8368 5.4927 12.8856 5.2475 12.8856 4.99988C12.8856 4.75225 12.8368 4.50706 12.742 4.27828C12.6473 4.04951 12.5084 3.84164 12.3333 3.66654C12.1582 3.49145 11.9503 3.35255 11.7216 3.25779C11.4928 3.16303 11.2476 3.11426 11 3.11426C10.7523 3.11426 10.5071 3.16303 10.2784 3.25779C10.0496 3.35255 9.84172 3.49145 9.66663 3.66654L2.66663 10.6665V13.3332Z" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 4.33325L11.6667 6.99992" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
              </g>
            </svg>
          </button>
        </div>
      </div>

      {/* Take Price Column */}
      <div className="flex flex-col w-[7%]">
        <button 
          onClick={() => onToggleTPSL(position.owner.toString())}
          className="text-xs font-medium text-[#FF9C50] hover:text-[#FF9C50]/80 text-left"
        >
          {takeProfit ? `$${formatNumber(takeProfit)}` : 'Set TP'}
        </button>
      </div>

      {/* Stop Loss Column */}
      <div className="flex flex-col w-[7%]">
        <button 
          onClick={() => onToggleTPSL(position.owner.toString())}
          className="text-xs font-medium text-[#FF9C50] hover:text-[#FF9C50]/80 text-left"
        >
          {stopLoss ? `$${formatNumber(stopLoss)}` : 'Set SL'}
        </button>
      </div>

      {/* Close Button */}
      <div className="w-[6%] flex justify-end">
        <button 
          onClick={() => onClose(position)}
          className="flex items-center justify-center h-8 px-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 
                   transition-colors duration-200"
        >
          <span className="text-xs font-semibold text-red-500">Close</span>
        </button>
      </div>
    </div>
  );
}; 