'use client';

import { FC } from 'react';
import { useGlobalStore } from '@/stores/store';
import { formatNumberCommas } from '@/utils/formatters';
import { getTokenIcon, asToken } from '@/lib/Token';
import { OracleUI } from '@/lib/types';
import { motion } from 'framer-motion';

interface TokenInfoProps {
  pair: string;
  onPairChange: (pair: string) => void;
  oraclePrice: OracleUI;
}

const TokenInfo: FC<TokenInfoProps> = (props) => {
  const { pair } = props;
  const marketData = useGlobalStore((state) => state.marketData);
  const baseToken = pair.split('-')[0];

  const stats = [
    {
      label: '24h High',
      value: marketData?.[baseToken]?.high || 0,
      prefix: '$',
      color: 'text-white'
    },
    {
      label: '24h Low',
      value: marketData?.[baseToken]?.low || 0,
      prefix: '$',
      color: 'text-white'
    },
    {
      label: '24h Change',
      value: marketData?.[baseToken]?.percentageChange24h || 0,
      suffix: '%',
      color: (marketData?.[baseToken]?.percentageChange24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'
    }
  ];

  return (
    <div className="relative w-full bg-[#0E151C] overflow-hidden border-b border-white/5 lg:max-h-[65px]">
      {/* Background Pattern */}
      <div className="absolute inset-0 w-full h-full opacity-[0.02]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <pattern id="smallGrid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M 8 0 L 0 0 0 8" fill="none" stroke="currentColor" strokeWidth="0.5"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#smallGrid)"/>
        </svg>
      </div>

      <div className="relative flex flex-col lg:flex-row items-center lg:h-[65px]">
        {/* Token Info - Left Side */}
        <div className="flex items-center px-4 py-3 lg:py-0 w-full lg:w-auto">
          <motion.div 
            className="relative shrink-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute inset-0 bg-orange-500/20 blur-lg rounded-full"/>
            <div className="relative w-8 h-8 lg:w-10 lg:h-10">
              {getTokenIcon(asToken(pair))}
            </div>
          </motion.div>
          
          <div className="ml-3">
            <div className="flex items-center gap-2">
              <h2 className="text-lg lg:text-xl font-bold text-white">Bitcoin</h2>
              <span className="text-orange-400 text-sm lg:text-base">BTC/USD</span>
              <span className="hidden lg:block text-xs text-white/40 px-2 py-0.5 rounded-full bg-white/5">
                Perpetual
              </span>
            </div>
            <p className="lg:hidden text-white/40 text-xs">Perpetual Futures</p>
          </div>
        </div>

        {/* Stats - Right Side */}
        <div className="flex items-center gap-2 lg:gap-6 px-4 py-2 lg:py-0 lg:ml-auto lg:mr-4 w-full lg:w-auto border-t border-white/5 lg:border-0">
          {stats.map((stat, index) => (
            <div 
              key={stat.label} 
              className="flex-1 lg:flex-none flex flex-col items-center lg:items-start px-3 relative"
            >
              {index !== 0 && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-8 bg-white/5"/>
              )}
              <p className="text-[10px] text-white/40">{stat.label}</p>
              <p className={`text-xs font-mono font-bold ${stat.color}`}>
                {stat.prefix}{formatNumberCommas(stat.value)}{stat.suffix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TokenInfo;