import React, { FC, useState } from 'react';
import { PositionAccount } from '@/lib/PositionAccount';
import { formatNumber } from '@/utils/formatters';
import { Side } from '@/lib/types';
import { Tooltip } from '@/components/common/tooltip';
import toast from 'react-hot-toast';

interface TPSLRowProps {
  position: PositionAccount;
  onToggleTPSL: () => void;
  onSetTPSL: (tp: string, sl: string) => Promise<void>;
  isSettingTPSL?: boolean;
  isPanelOpen?: boolean;
  takeProfit: number | null;
  stopLoss: number | null;
  currentPrice: number;
}

export const TPSLRow: FC<TPSLRowProps> = ({
  position,
  onToggleTPSL,
  onSetTPSL,
  isSettingTPSL = false,
  isPanelOpen = false,
  takeProfit,
  stopLoss,
  currentPrice
}) => {
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');
  const [errors, setErrors] = useState({ tp: '', sl: '' });

  const isLong = position.side === Side.Long;
  const BUFFER_PERCENTAGE = 0.001;
  const minTpPrice = isLong ? currentPrice * (1 + BUFFER_PERCENTAGE) : 0;
  const maxTpPrice = !isLong ? currentPrice * (1 - BUFFER_PERCENTAGE) : Infinity;
  const entryPrice = position.price / 1e6;

  const validatePrice = (price: string, type: 'tp' | 'sl'): { isValid: boolean; message: string } => {
    if (price === '') return { isValid: true, message: '' };
    
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) {
      return { 
        isValid: false, 
        message: 'Please enter a valid number' 
      };
    }

    if (type === 'tp') {
      if (isLong && numericPrice < minTpPrice) {
        return { 
          isValid: false, 
          message: `Take profit must be above $${formatNumber(minTpPrice)}` 
        };
      }
      if (!isLong && numericPrice > maxTpPrice) {
        return {
          isValid: false,
          message: `Take profit must be below $${formatNumber(maxTpPrice)}`
        };
      }
    } else { // Stop Loss
      if (isLong && numericPrice > entryPrice) {
        return {
          isValid: false,
          message: `Stop loss must be below $${formatNumber(entryPrice)}`
        };
      }
      if (!isLong && numericPrice < entryPrice) {
        return {
          isValid: false,
          message: `Stop loss must be above $${formatNumber(entryPrice)}`
        };
      }
    }

    return { isValid: true, message: '' };
  };

  const handleTpChange = (value: string) => {
    if (takeProfit) {
      toast.error('Take profit is already set');
      return;
    }
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setTpPrice(value);
      if (value) {
        const validation = validatePrice(value, 'tp');
        setErrors(prev => ({ ...prev, tp: validation.message }));
      } else {
        setErrors(prev => ({ ...prev, tp: '' }));
      }
    }
  };

  const handleSlChange = (value: string) => {
    if (stopLoss) {
      toast.error('Stop loss is already set');
      return;
    }
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setSlPrice(value);
      if (value) {
        const validation = validatePrice(value, 'sl');
        setErrors(prev => ({ ...prev, sl: validation.message }));
      } else {
        setErrors(prev => ({ ...prev, sl: '' }));
      }
    }
  };

  const handleSubmit = async () => {
    const tpValidation = validatePrice(tpPrice, 'tp');
    const slValidation = validatePrice(slPrice, 'sl');

    if (tpValidation.isValid && slValidation.isValid) {
      await onSetTPSL(tpPrice, slPrice);
      setTpPrice('');
      setSlPrice('');
      setErrors({ tp: '', sl: '' });
    }
  };

  return (
    <>
      {/* Desktop Version */}
      <div className="hidden 2xl:block relative">
        {isPanelOpen && (
          <div className="absolute right-0 z-50 w-full bg-[#0A0F14]">
            <div className="px-2 shadow-xl 2xl:py-3">
              {/* Take Profit Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">Take Profit</span>
                  <span className="text-xs text-white/50">
                    Current: ${formatNumber(currentPrice)}
                  </span>
                </div>
                <div className={`rounded-lg p-2.5 2xl:p-0 space-y-2 ${errors.tp ? 'ring-1 ring-red-500/20' : ''}`}>
                  <div className="flex items-center justify-between text-[10px] text-white/40">
                    <span>{isLong ? 'Min' : 'Max'}: ${formatNumber(isLong ? minTpPrice : maxTpPrice)}</span>
                    <span>{takeProfit ? `Current: $${formatNumber(takeProfit)}` : 'Not Set'}</span>
                  </div>
                  <Tooltip content={errors.tp} side="bottom" open={Boolean(tpPrice && errors.tp)}>
                    <input
                      type="text"
                      value={tpPrice}
                      onChange={(e) => handleTpChange(e.target.value)}
                      inputMode="decimal"
                      placeholder="Enter take profit price"
                      className={`w-full bg-[#171D24] rounded-md px-3 py-2 text-right text-xs font-medium placeholder:text-white/25 outline-none ${
                        errors.tp ? 'text-red-400' : 'text-white'
                      }`}
                    />
                  </Tooltip>
                </div>
              </div>

              {/* Stop Loss Input */}
              <div className="space-y-2 2xl:mt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">Stop Loss</span>
                  <span className="text-xs text-white/50">
                    Entry: ${formatNumber(entryPrice)}
                  </span>
                </div>
                <div className={`bg-[#0A0F14] rounded-lg p-2.5 2xl:p-0 space-y-2 ${errors.sl ? 'ring-1 ring-red-500/20' : ''}`}>
                  <div className="flex items-center justify-between text-[10px] text-white/40">
                    <span>{isLong ? 'Max' : 'Min'}: ${formatNumber(entryPrice)}</span>
                    <span>{stopLoss ? `Current: $${formatNumber(stopLoss)}` : 'Not Set'}</span>
                  </div>
                  <Tooltip content={errors.sl} side="bottom" open={Boolean(slPrice && errors.sl)}>
                    <input
                      type="text"
                      value={slPrice}
                      onChange={(e) => handleSlChange(e.target.value)}
                      inputMode="decimal"
                      placeholder="Enter stop loss price"
                      className={`w-full bg-[#171D24] rounded-md px-3 py-2 text-right text-xs font-medium placeholder:text-white/25 outline-none ${
                        errors.sl ? 'text-red-400' : 'text-white'
                      }`}
                    />
                  </Tooltip>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-3">
                <button 
                  onClick={onToggleTPSL}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-white/50 hover:text-white/70 text-xs font-medium"
                >
                  Cancel
                </button>
                <button 
                  disabled={(!tpPrice && !slPrice) || isSettingTPSL || !!errors.tp || !!errors.sl}
                  onClick={handleSubmit}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    (!tpPrice && !slPrice) || isSettingTPSL || !!errors.tp || !!errors.sl
                      ? 'bg-orange-500/50 text-white/50 cursor-not-allowed' 
                      : 'bg-orange-500 text-white hover:bg-orange-400'
                  }`}
                >
                  {isSettingTPSL ? 'Setting...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Version (existing code) */}
      <div className="flex 2xl:hidden flex-col px-2 space-y-3">
        {/* Main Row */}
        <div className="flex items-center space-x-2">
          <div className="flex-1 bg-[#0A0F14] rounded-lg p-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Take Profit */}
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500/10 flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <span className="text-xs text-white/50">
                    {takeProfit ? `$${formatNumber(takeProfit)}` : '-'}
                  </span>
                </div>
                
                {/* Stop Loss */}
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500/10 flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
                    </svg>
                  </div>
                  <span className="text-xs text-white/50">
                    {stopLoss ? `$${formatNumber(stopLoss)}` : '-'}
                  </span>
                </div>
              </div>

              {/* Edit Button */}
              <button 
                onClick={onToggleTPSL}
                className="text-orange-500 hover:text-orange-400"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.66663 13.3332H5.33329L12.3333 6.33321C12.5084 6.15811 12.6473 5.95024 12.742 5.72147C12.8368 5.4927 12.8856 5.2475 12.8856 4.99988C12.8856 4.75225 12.8368 4.50706 12.742 4.27828C12.6473 4.04951 12.5084 3.84164 12.3333 3.66654C12.1582 3.49145 11.9503 3.35255 11.7216 3.25779C11.4928 3.16303 11.2476 3.11426 11 3.11426C10.7523 3.11426 10.5071 3.16303 10.2784 3.25779C10.0496 3.35255 9.84172 3.49145 9.66663 3.66654L2.66663 10.6665V13.3332Z" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 4.33325L11.6667 6.99992" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Edit Panel */}
        {isPanelOpen && (
          <div className="space-y-3">
            {/* Take Profit Input */}
            <div className={`bg-[#0A0F14] rounded-lg p-2.5 space-y-2 ${errors.tp ? 'ring-1 ring-red-500/20' : ''}`}>
              <div className="flex items-center justify-between text-[10px] text-white/40">
                <span>{isLong ? 'Min' : 'Max'}: ${isLong ? minTpPrice.toFixed(2) : maxTpPrice.toFixed(2)}</span>
                <span>Current: ${currentPrice.toFixed(2)}</span>
              </div>
              <Tooltip content={errors.tp} side="bottom" open={Boolean(tpPrice && errors.tp)}>
                <input
                  type="text"
                  value={tpPrice}
                  onChange={(e) => handleTpChange(e.target.value)}
                  inputMode="decimal"
                  placeholder="Enter take profit price"
                  className={`w-full bg-[#171D24] rounded-md px-3 py-2 text-right text-xs font-medium placeholder:text-white/25 outline-none ${
                    errors.tp ? 'text-red-400' : 'text-white'
                  }`}
                />
              </Tooltip>
            </div>

            {/* Stop Loss Input */}
            <div className={`bg-[#0A0F14] rounded-lg p-2.5 space-y-2 ${errors.sl ? 'ring-1 ring-red-500/20' : ''}`}>
              <div className="flex items-center justify-between text-[10px] text-white/40">
                <span>{isLong ? 'Max' : 'Min'}: ${entryPrice.toFixed(2)}</span>
                <span>Entry: ${entryPrice.toFixed(2)}</span>
              </div>
              <Tooltip content={errors.sl} side="bottom" open={Boolean(slPrice && errors.sl)}>
                <input
                  type="text"
                  value={slPrice}
                  onChange={(e) => handleSlChange(e.target.value)}
                  inputMode="decimal"
                  placeholder="Enter stop loss price"
                  className={`w-full bg-[#171D24] rounded-md px-3 py-2 text-right text-xs font-medium placeholder:text-white/25 outline-none ${
                    errors.sl ? 'text-red-400' : 'text-white'
                  }`}
                />
              </Tooltip>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button 
                onClick={onToggleTPSL}
                className="flex-1 px-3 py-2 rounded-lg bg-[#0A0F14] text-white/50 hover:text-white/70 text-xs font-medium"
              >
                Cancel
              </button>
              <button 
                disabled={(!tpPrice && !slPrice) || isSettingTPSL || !!errors.tp || !!errors.sl}
                onClick={handleSubmit}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  (!tpPrice && !slPrice) || isSettingTPSL || !!errors.tp || !!errors.sl
                    ? 'bg-orange-500/50 text-white/50 cursor-not-allowed' 
                    : 'bg-orange-500 text-white hover:bg-orange-400'
                }`}
              >
                {isSettingTPSL ? 'Setting...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}; 