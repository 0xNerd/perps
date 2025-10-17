"use client"

import { FC, useState } from 'react';

interface Props {
  slippage: number;
  onSlippageChange: (value: number) => void;
}

const slippagePresets = [0.1, 0.5, 0.8];

export const SlippageInput: FC<Props> = ({
  slippage,
  onSlippageChange
}) => {
  const [showSlippage, setShowSlippage] = useState(false);

  const adjustValue = (value: number, increment: boolean, min: number, max: number, step: number = 0.1) => {
    const newValue = increment ? value + step : value - step;
    return Math.min(Math.max(newValue, min), max);
  };

  return (
    <div className="space-y-2">
      <div 
        className="flex items-center justify-between cursor-pointer py-1"
        onClick={() => setShowSlippage(!showSlippage)}
      >
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-white/60">Slippage Tolerance</p>
          <span className="bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded text-xs font-semibold">
            {slippage}%
          </span>
        </div>
        <svg
          className={`w-3 h-3 transition-transform ${showSlippage ? 'rotate-180' : ''}`}
          viewBox="0 0 12 8"
          fill="none"
        >
          <path d="M1.5 1.75 6 6.25l4.5-4.5" stroke="currentColor" strokeWidth="2" className="text-white/40"/>
        </svg>
      </div>

      {showSlippage && (
        <div className="space-y-2 mt-2 pb-1">
          <div className="relative">
            <input
              type="number"
              value={slippage}
              onChange={(e) => onSlippageChange(Number(e.target.value))}
              className="w-full bg-[#131B24] text-white border border-white/5 rounded-lg px-4 py-2 text-sm 
                       [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none 
                       [&::-webkit-inner-spin-button]:appearance-none placeholder:text-white/20
                       focus:border-orange-500/20 transition-colors"
              min={0.1}
              max={5}
              step={0.1}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <button 
                className="p-1.5 hover:bg-[#1C2630] rounded-md transition-colors"
                onClick={() => onSlippageChange(adjustValue(slippage, true, 0.1, 5))}
              >
                <svg width="8" height="6" viewBox="0 0 12 8" fill="none">
                  <path d="M1.5 6.25 6 1.75l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40"/>
                </svg>
              </button>
              <button 
                className="p-1.5 hover:bg-[#1C2630] rounded-md transition-colors"
                onClick={() => onSlippageChange(adjustValue(slippage, false, 0.1, 5))}
              >
                <svg width="8" height="6" viewBox="0 0 12 8" fill="none">
                  <path d="M1.5 1.75 6 6.25l4.5-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="flex gap-1.5">
            {slippagePresets.map((preset) => (
              <button
                key={preset}
                onClick={() => onSlippageChange(preset)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors
                  ${slippage === preset 
                    ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' 
                    : 'bg-[#131B24] text-white/60 border border-white/5 hover:bg-[#1C2630] hover:border-orange-500/20'
                  }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}; 