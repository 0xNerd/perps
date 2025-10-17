import { FC, useEffect, useState } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';

const CopyTradingHero: FC = () => {
  const [tradeCount, setTradeCount] = useState(0);
  const controls = useAnimation();

  // Simulate live trading activity
  useEffect(() => {
    const interval = setInterval(() => {
      setTradeCount(prev => prev + 1);
      controls.start({
        scale: [1, 1.2, 1],
        transition: { duration: 0.3 }
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Desktop Version */}
      <div className="hidden md:block relative rounded-2xl bg-gradient-to-br from-[#1C2630] to-[#131920] p-8 mb-6 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-orange-500/20 rounded-full blur-[128px] -translate-y-1/2 translate-x-1/2 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/20 rounded-full blur-[96px] translate-y-1/2 -translate-x-1/2 animate-pulse" />
        </div>
        
        <div className="relative flex flex-col lg:flex-row gap-12 items-center">
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div 
              animate={controls}
              className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-sm font-medium mb-6"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              {tradeCount} Live Trades
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Copy Trade Like a{' '}
              <motion.span 
                className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-500"
                animate={{ 
                  backgroundPosition: ['0% 0%', '100% 100%'],
                  scale: [1, 1.1, 1] 
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse" 
                }}
              >
                Pro
              </motion.span>
            </h1>
            
            <p className="text-lg text-white/60 mb-8 max-w-2xl">
              Mirror the trades of top performers automatically. Start with 0.1 SOL and let your portfolio grow while you sleep.
            </p>
            
            {/* Stats Grid with Hover Effects */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 rounded-xl p-4 border border-white/5 hover:border-orange-500/20 transition-colors"
              >
                <p className="text-2xl font-bold text-white mb-1">$12.5M+</p>
                <p className="text-sm text-white/60">Total Volume</p>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 rounded-xl p-4 border border-white/5 hover:border-purple-500/20 transition-colors"
              >
                <p className="text-2xl font-bold text-white mb-1">5,234</p>
                <p className="text-sm text-white/60">Active Copiers</p>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 rounded-xl p-4 border border-white/5 hover:border-green-500/20 transition-colors"
              >
                <p className="text-2xl font-bold text-white mb-1">89%</p>
                <p className="text-sm text-white/60">Win Rate</p>
              </motion.div>
            </div>
          </div>

          {/* Right Content - Interactive Chart Card */}
          <motion.div 
            className="flex-1 w-full"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="bg-black/20 rounded-xl p-6 border border-white/5 hover:border-orange-500/20 transition-colors">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-white font-semibold">Average Returns</h3>
                  <p className="text-white/60 text-sm">Top Traders (30d)</p>
                </div>
                <span className="text-green-400 font-semibold">+124.5%</span>
              </div>
              
              {/* Chart */}
              <div className="h-48 sm:h-52 relative">
                <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="50%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="url(#chartGradient)" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="url(#chartGradient)" stopOpacity="0" />
                    </linearGradient>
                    {/* Glow effect */}
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  
                  {/* Grid lines */}
                  <g className="grid-lines text-white/5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <line
                        key={i}
                        x1="0"
                        y1={40 * i}
                        x2="400"
                        y2={40 * i}
                        stroke="currentColor"
                        strokeDasharray="4 4"
                      />
                    ))}
                  </g>

                  {/* Main chart line with glow */}
                  <path
                    d="M0,160 Q100,120 200,140 T400,80"
                    fill="none"
                    stroke="url(#chartGradient)"
                    strokeWidth="3"
                    filter="url(#glow)"
                    className="animate-draw"
                  />
                  
                  {/* Area fill */}
                  <path
                    d="M0,160 Q100,120 200,140 T400,80 L400,200 L0,200 Z"
                    fill="url(#areaGradient)"
                    className="animate-fade-in"
                  />

                  {/* Data points */}
                  <g className="data-points">
                    {[
                      { x: 0, y: 160 },
                      { x: 200, y: 140 },
                      { x: 400, y: 80 }
                    ].map((point, i) => (
                      <motion.circle
                        key={i}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill="url(#chartGradient)"
                        stroke="white"
                        strokeWidth="2"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.2 + 0.5 }}
                        className="animate-pulse"
                      />
                    ))}
                  </g>
                </svg>
                
                {/* Trading Indicators with improved positioning */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="absolute top-[20%] right-[30%] sm:right-1/3 flex items-center gap-1.5 bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-medium shadow-lg backdrop-blur-sm"
                >
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                  Buy
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.3 }}
                  className="absolute bottom-[30%] left-[20%] sm:left-1/4 flex items-center gap-1.5 bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-xs font-medium shadow-lg backdrop-blur-sm"
                >
                  <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                  Sell
                </motion.div>

                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-white/40 py-2">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>
              </div>
              
              {/* Add floating trade notifications */}
              <AnimatePresence mode="wait">
                {tradeCount > 0 && (
                  <motion.div
                    key={tradeCount}
                    initial={{ opacity: 0, y: 20, x: 20 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    exit={{ opacity: 0, y: -20, x: 0 }}
                    transition={{ 
                      duration: 0.5,
                      ease: "easeOut"
                    }}
                    className="absolute -top-4 right-4 bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-sm backdrop-blur-sm"
                  >
                    New Trade +${(Math.random() * 2000 + 500).toFixed(2)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden space-y-4 mb-6">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative px-4 pt-6 pb-10 bg-gradient-to-br from-[#1C2630] to-[#131920] rounded-b-[2.5rem]"
        >
          {/* Gradient Orbs */}
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-orange-500/20 rounded-full blur-[96px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-purple-500/20 rounded-full blur-[64px] translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative">
            {/* Live Trading Badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-sm font-medium mb-4"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Live Trading
            </motion.div>
            
            {/* Title and Description */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-white mb-3 leading-tight"
            >
              Copy Trade Like a <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-500">Pro</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-base text-white/60 mb-6"
            >
              Mirror the trades of top performers automatically. Start with 0.1 SOL and let your portfolio grow while you sleep.
            </motion.p>
          </div>
        </motion.div>

        {/* Stats Cards Container */}
        <div className="">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-[#1C2630] rounded-[2.5rem] p-4 border border-white/5 shadow-xl"
          >
            {/* Stats Row */}
            <div className="flex items-center justify-between mb-6 py-4 px-3 sm:px-6">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-white mb-1">$12.5M+</p>
                <p className="text-xs text-white/60">Volume</p>
              </motion.div>
              <div className="h-8 w-[1px] bg-white/5" />
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-white mb-1">5,234</p>
                <p className="text-xs text-white/60">Copiers</p>
              </motion.div>
              <div className="h-8 w-[1px] bg-white/5" />
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-white mb-1">89%</p>
                <p className="text-xs text-white/60">Win Rate</p>
              </motion.div>
            </div>

            {/* Chart Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-black/20 rounded-[2rem] px-6 py-4 border border-white/5"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-white font-semibold text-sm">Average Returns</h3>
                  <p className="text-white/60 text-xs">Top Traders (30d)</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-green-400 font-semibold text-sm">+124.5%</span>
                </div>
              </div>
              
              <div className="h-36 relative">
                <svg className="w-full h-full" viewBox="0 0 400 200">
                  <defs>
                    <linearGradient id="mobileChartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                    <linearGradient id="mobileAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="url(#mobileChartGradient)" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="url(#mobileChartGradient)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,160 Q100,120 200,140 T400,80"
                    fill="none"
                    stroke="url(#mobileChartGradient)"
                    strokeWidth="3"
                    className="animate-draw"
                  />
                  <path
                    d="M0,160 Q100,120 200,140 T400,80 L400,200 L0,200 Z"
                    fill="url(#mobileAreaGradient)"
                    className="animate-fade-in"
                  />
                </svg>
                
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="absolute top-1/4 right-1/3 flex items-center gap-1.5 bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-medium"
                >
                  <span className="w-1 h-1 bg-green-400 rounded-full"></span>
                  Buy
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.3 }}
                  className="absolute bottom-1/3 left-1/4 flex items-center gap-1.5 bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-xs font-medium"
                >
                  <span className="w-1 h-1 bg-orange-500 rounded-full"></span>
                  Sell
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default CopyTradingHero;