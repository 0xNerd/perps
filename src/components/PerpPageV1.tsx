'use client';

import { FC, useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

import BuySellWidget from './trading/BuySellWidget';
import PriceComponent from './trading/PriceComponent';
import OpenPositions from './trading/OpenPositions';
import TokenInfo from './trading/TokenInfo';
import MarketInfo from './trading/MarketInfo';

import { asToken } from '@/lib/Token';
import { usePythFeed } from '@/hooks/usePythFeed';
import { useGlobalStore } from '@/stores/store';
import { POOL_CONFIG } from '@/utils/constants';

// Dynamically import TradingView component to avoid SSR issues
const TradingViewChart = dynamic(() => import('@/components/trading/ChartComponent'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#1C2631] animate-pulse" />
});

const PerpPageV1: FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Pool selection state
  const { activePair, setActivePair, poolData, userData } = useGlobalStore();

  // Price feed subscription
  const { price: oraclePrice } = usePythFeed(POOL_CONFIG.getPythId(activePair));

  // Initialize sheet position as closed
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const toggleSheet = () => {
    setIsSheetOpen(!isSheetOpen);
  };

  const handlePairChange = (newPair: string) => {
    setActivePair(newPair);
  };


  const chartProps = {
    pair: POOL_CONFIG.getPythTicker(activePair),
    token: asToken(activePair),
    oraclePrice,
  };

  return (
    <>
      {/* Desktop view */}
      <div className="hidden lg:flex w-full h-full border-t border-[#17212b] flex flex-1 lg:mb-[27px] overflow-y-scroll">
        {/* Left Column */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex w-2/3 flex-col" 
          ref={containerRef}
        >
          <div className="w-full h-full">
            <div className="h-full w-full bg-[#131B24] flex flex-col">
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="w-full shrink-0"
              >
                <TokenInfo 
                  pair={activePair}
                  onPairChange={handlePairChange}
                  oraclePrice={oraclePrice}
                />
              </motion.div>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="min-h-[450px] w-full"
              >
                <TradingViewChart {...chartProps} />
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="w-full shrink-0 flex-1"
              >
                <OpenPositions poolData={poolData} userData={userData}/>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="w-1/3 overflow-hidden flex flex-col border-l border-[#17212b]"
        >
          <div className="w-full shrink-0">
            <PriceComponent oraclePrice={oraclePrice} />
          </div>
          <div className="flex flex-col flex-1 w-full">
            <div className="w-full">
              <BuySellWidget currentPrice={oraclePrice} activePair={activePair}/>
            </div>
            <div className="h-full w-full bg-[#131B24]">
              <MarketInfo />
            </div>
          </div>
        </motion.div>
      </div>

      {/* New Mobile View */}
      <div className="flex flex-col h-full lg:hidden">
        {/* Persistent Chart View */}
        <div className="fixed inset-0 flex flex-col">
          <div className="flex-shrink-0">
            <TokenInfo 
              pair={activePair}
              onPairChange={handlePairChange}
              oraclePrice={oraclePrice}
            />
          </div>
          
          {/* Scrollable Chart and Positions */}
          <div className="flex-1 overflow-y-auto mb-[6rem]">
            <div className="h-[40vh] lg:h-[60vh] w-full">
              <TradingViewChart {...chartProps} />
            </div>
            <div>
              <OpenPositions 
                poolData={poolData} 
                userData={userData}
              />
            </div>
          </div>
        </div>

        {/* Bottom Sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: isSheetOpen ? '0%' : '87%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 max-h-[90vh] bg-[#1b2430] shadow-2xl flex flex-col rounded-t-2xl"
          style={{
            height: 'min(695px, 90vh)'
          }}
        >
          {/* Fixed Header Section */}
          <div className="flex-shrink-0 border-b border-white/5">
            <motion.button 
              className="h-1.5 w-12 bg-white/20 rounded-full mx-auto my-3 flex" 
              onClick={toggleSheet}
            />
            <div className="px-4 pb-4">
              <PriceComponent oraclePrice={oraclePrice} />
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain">
            <div className="p-4 space-y-4 pb-[7rem]">
              <BuySellWidget 
                currentPrice={oraclePrice} 
                activePair={activePair}
              />
              <MarketInfo />
            </div>
          </div>
        </motion.div>

        {/* Floating Action Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          whileTap={{ scale: 0.95 }}
          className="fixed right-4 bottom-20 z-50 p-3 rounded-xl
                     bg-gradient-to-tr from-orange-500 to-orange-600
                     shadow-lg shadow-orange-500/20
                     overflow-hidden group"
          onClick={toggleSheet}
        >
          {/* Background animation */}
          <div className="absolute inset-0 bg-orange-400/20">
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              animate={{
                background: [
                  "radial-gradient(circle at 0% 0%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                  "radial-gradient(circle at 100% 100%, rgba(255,255,255,0.1) 0%, transparent 50%)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
            />
          </div>

          {/* Icon with rotation */}
          <motion.div
            animate={{ rotate: isSheetOpen ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="relative w-6 h-6"
          >
            <svg 
              className="text-white" 
              viewBox="0 0 24 24" 
              fill="none" 
              strokeWidth={2.5}
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                d="M5 15l7-7 7 7"
              />
            </svg>
          </motion.div>

          {/* Subtle glow effect */}
          <div className="absolute inset-0 rounded-xl bg-orange-400/20 blur-xl -z-10" />
        </motion.button>
      </div>
    </>
  );
};

export default PerpPageV1;
