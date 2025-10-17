"use client"

import { FC, useMemo } from 'react';
import * as Slider from '@radix-ui/react-slider';
import { SlippageInput } from '@/components/common/SlippageInput';
import { motion } from 'framer-motion';

interface Props {
  leverage: number;
  onChange: (value: number) => void;
  isWalletConnected: boolean;
  isAmountEntered: boolean;
  positionSide: 'long' | 'short';
  slippage: number;
  onSlippageChange: (value: number) => void;
}


export const LeverageInput: FC<Props> = ({
  leverage,
  onChange,
  positionSide,
  slippage,
  onSlippageChange
}) => {
  // Calculate risk level based on leverage
  const riskLevel = useMemo(() => {
    if (leverage <= 25) return { text: 'Low Risk', color: 'text-green-400' };
    if (leverage <= 50) return { text: 'Medium Risk', color: 'text-yellow-400' };
    if (leverage <= 75) return { text: 'High Risk', color: 'text-orange-400' };
    return { text: 'Extreme Risk', color: 'text-red-400' };
  }, [leverage]);

  const colors = {
    long: {
      primary: '#32DF7B',
      secondary: '#28A95E',
      bg: 'rgba(50, 223, 123, 0.1)'
    },
    short: {
      primary: '#FF5C5C',
      secondary: '#CC4A4A',
      bg: 'rgba(255, 92, 92, 0.1)'
    }
  }[positionSide];

  return (
    <div className="unselectable space-y-6">
      <div className="space-y-3">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-white/60">Leverage</p>
            <p className={`text-xs font-medium ${riskLevel.color}`}>{riskLevel.text}</p>
          </div>
          <div className="relative">
            <div className="flex items-center bg-[#131B24] rounded-lg px-3 py-2 hover:bg-[#1C2630] transition-colors border border-white/5">
              <input
                type="number"
                value={leverage}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-[50px] bg-transparent text-right text-sm font-semibold text-white outline-none 
                         [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none 
                         [&::-webkit-inner-spin-button]:appearance-none placeholder:text-white/20"
                min={1.1}
                max={100}
                step={0.1}
              />
              <span className="text-white/40 text-sm font-medium">×</span>
            </div>
          </div>
        </div>

        {/* Slider Section */}
        <div className="px-1">
          <Slider.Root
            className="relative flex items-center select-none touch-none w-full h-10"
            value={[leverage]}
            onValueChange={([value]) => onChange(value)}
            min={1.1}
            max={100}
            step={0.1}
          >
            {/* Risk Zone Background */}
            <div className="absolute top-[18px] left-0 right-0 flex h-[3px] rounded-full overflow-hidden">
              <div className="flex-1 bg-green-400/10" />
              <div className="flex-1 bg-yellow-400/10" />
              <div className="flex-1 bg-orange-400/10" />
              <div className="flex-1 bg-red-400/10" />
            </div>

            <Slider.Track className="relative grow rounded-full h-[3px] bg-[#131B24]">
              <Slider.Range 
                className="absolute h-full rounded-full"
                style={{ backgroundColor: colors.primary }}
              />
            </Slider.Track>

            <Slider.Thumb 
              className="block w-6 h-6 focus:outline-none"
              style={{ touchAction: 'none' }}
            >
              <motion.div
                whileTap={{ scale: 0.95 }}
                className="w-full h-full"
              >
                <div 
                  className="w-full h-full rounded-md bg-gradient-to-b cursor-grab active:cursor-grabbing"
                  style={{
                    backgroundImage: `linear-gradient(to bottom, ${colors.primary}, ${colors.secondary})`,
                    boxShadow: `0 0 10px ${colors.primary}40`
                  }}
                >
                  <div className="flex flex-col justify-center items-center h-full gap-[2px]">
                    {[...Array(3)].map((_, i) => (
                      <div 
                        key={i}
                        className="w-2 h-[2px] rounded-full"
                        style={{ backgroundColor: colors.secondary }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </Slider.Thumb>
          </Slider.Root>

          {/* Tick Marks */}
          <div className="flex justify-between px-1 mt-1">
            {[1.1, 25, 50, 75, 100].map((tick) => (
              <span key={tick} className="text-[10px] font-medium text-white/40">
                {tick}×
              </span>
            ))}
          </div>
        </div>
      </div>

      <SlippageInput 
        slippage={slippage}
        onSlippageChange={onSlippageChange}
      />
    </div>
  );
};