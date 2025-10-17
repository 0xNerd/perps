'use client';

import { FC, useMemo, useState, useRef, useEffect, memo } from 'react';
import { useGlobalStore } from '@/stores/store';
import { POOL_CONFIG } from '@/utils/constants';
import { getTokenIcon, TokenE } from '@/lib/Token';
import { usePythFeed } from '@/hooks/usePythFeed';
import { formatNumberCommas } from '@/utils/formatters';
import LPTradePanel from '@/components/liquidity/LPTradePanel';
import { motion } from 'framer-motion';

const TokenIcon = memo(({ token }: { token: TokenE }) => (
  <div className="w-8 h-8 flex items-center justify-center text-white">
    <div className="w-6 h-6">
      {getTokenIcon(token)}
    </div>
  </div>
));
TokenIcon.displayName = 'TokenIcon';

const BackgroundStars = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-radial from-orange-500/[0.02] to-transparent" />
      </div>
    );
  }

  const stars = [
    { left: 18.4069, top: 52.831 },
    { left: 35.7, top: 28.3 },
    { left: 72.1, top: 65.9 },
    { left: 45.2, top: 82.4 },
    { left: 88.6, top: 31.7 },
    { left: 12.3, top: 75.1 }
  ];

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-gradient-radial from-orange-500/[0.02] to-transparent" />
      {stars.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute w-[1px] h-[1px] bg-white/30 rounded-full"
          initial={{ opacity: 0.1 }}
          animate={{
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut"
          }}
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`
          }}
        />
      ))}
    </div>
  );
};

const LPVisualizer: FC = () => {
  const [activeNode, setActiveNode] = useState<'traders' | 'lp' | null>(null);
  const poolData = useGlobalStore((state) => state.poolData);
  
  const tokens = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return [];
    return Object.values(poolData)[0].getTokenList();
  }, [poolData]);

  return (
    <div className="relative mb-4 rounded-3xl bg-[#0A0F14] p-8 backdrop-blur-xl border border-white/5 overflow-hidden min-h-[500px]">
      {/* Star field background */}
      <div className="absolute inset-0 overflow-hidden">
        <BackgroundStars />
      </div>

      <div className="relative z-10">
        {/* Central System */}
        <div className="flex items-center justify-center">
          <div className="relative">
            {/* Orbital Paths */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400">
              <motion.circle
                cx="200"
                cy="200"
                r="160"
                stroke="url(#gradientPath)"
                strokeWidth="0.5"
                fill="none"
                strokeDasharray="4 4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
              <defs>
                <linearGradient id="gradientPath" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F97316" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            <motion.div
              className="relative w-32 h-32 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 p-[2px]"
              animate={{
                boxShadow: [
                  "0 0 20px rgba(249, 115, 22, 0.2)",
                  "0 0 40px rgba(249, 115, 22, 0.4)",
                  "0 0 20px rgba(249, 115, 22, 0.2)"
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <div className="w-full h-full rounded-full bg-[#0A0F14] flex items-center justify-center">
                <motion.img
                  src=""
                  alt=""
                  className="w-20 h-20"
                  animate={{
                    rotate: 360
                  }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
              </div>
            </motion.div>

            {/* Orbiting Tokens */}
            {tokens.map((token, i) => (
              <motion.div
                key={token}
                className="absolute"
                animate={{
                  rotate: 360
                }}
                transition={{
                  duration: 20 + i * 2,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{
                  width: '320px',
                  height: '320px',
                  left: 'calc(50% - 160px)',
                  top: 'calc(50% - 160px)'
                }}
              >
                <motion.div
                  className="absolute -left-4"
                  whileHover={{ scale: 1.2 }}
                  style={{ rotate: `${(360 / tokens.length) * i}deg` }}
                >
                  <TokenIcon token={token as TokenE} />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Interactive Nodes */}
        <div className="mt-12 grid lg:grid-cols-2 grid-cols-1 gap-8 max-w-2xl mx-auto">
          <motion.div
            className="relative group"
            onHoverStart={() => setActiveNode('traders')}
            onHoverEnd={() => setActiveNode(null)}
            whileHover={{ scale: 1.05 }}
          >
            <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-[#1A1F26] rounded-xl p-6 border border-orange-500/20">
              <motion.div
                className="w-12 h-12 mx-auto mb-4 text-orange-500"
                animate={activeNode === 'traders' ? {
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </motion.div>
              <h3 className="text-xl font-bold text-white text-center mb-2">Traders</h3>
              <p className="text-white/50 text-sm text-center">Trade with up to 100x leverage</p>
            </div>
          </motion.div>

          <motion.div
            className="relative group"
            onHoverStart={() => setActiveNode('lp')}
            onHoverEnd={() => setActiveNode(null)}
            whileHover={{ scale: 1.05 }}
          >
            <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-[#1A1F26] rounded-xl p-6 border border-orange-500/20">
              <motion.div
                className="w-12 h-12 mx-auto mb-4 text-orange-500"
                animate={activeNode === 'lp' ? {
                  scale: [1, 1.1, 1]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </motion.div>
              <h3 className="text-xl font-bold text-white text-center mb-2">Liquidity Providers</h3>
              <p className="text-white/50 text-sm text-center">Earn fees from trades</p>
            </div>
          </motion.div>
        </div>

        {/* Description */}
        <motion.div 
          className="mt-12 text-center max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-white/70">
            The LP token represents your share in the liquidity pool. As traders open and close positions,
            you earn fees proportional to your share of the pool.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

const LiquidityHome: FC = () => {
  const poolData = useGlobalStore((state) => state.poolData);
  const priceStats = useGlobalStore((state) => state.priceStats);


  const tvl = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return 0;
    return Object.values(poolData)[0].getLiquidities();
  }, [poolData, priceStats]);

  const lpPrice = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return 0;
    return Object.values(poolData)[0].getLpTokenPrice();
  }, [poolData]);

  const totalSupply = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return 0;
    // Convert to number for display with decimals
    return Number(Object.values(poolData)[0].lpData.supply) / Math.pow(10, Object.values(poolData)[0].lpData.decimals);
  }, [poolData]);

  const pythPrices = POOL_CONFIG.tokens.map(token => {
    const { price } = usePythFeed(token.pythId);
    return { symbol: token.symbol, price };
  });

  const tokenAllocations = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return [];
    
    const pool = Object.values(poolData)[0];
    
    return pool.getTokenList().map(token => {
      const custody = pool.getCustodyAccount(token);
      if (!custody) return null;
      
      // Get price for this token
      const pythPrice = pythPrices.find(p => p.symbol === token)?.price;

      const amount = custody.getAmount();
      
      // Calculate USD value with proper decimal handling
      const priceInUsd = pythPrice ? 
        Number(pythPrice.price) * Math.pow(10, pythPrice.expo) : 0;

      const usdValue = priceInUsd * amount;
      
      return {
        symbol: token,
        name: typeof token === 'string' ? token : String(token),
        poolSize: {
          usd: usdValue,
          native: amount
        },
        currentWeight: pythPrice ? custody.getCurrentWeight({
          currentPrice: priceInUsd,
          usdVolume24hr: 0,
          usd24hrChange: 0
        }, tvl!) : 0,
        targetWeight: pool.getTokenTargetWeight(token),
        utilization: custody.getUtilizationRate().toFixed(2)
      };
    }).filter(Boolean);
  }, [poolData, pythPrices, tvl, priceStats]);



  const aumLimit = useMemo(() => {
    if (!poolData || !Object.values(poolData)[0]) return null;
    return Object.values(poolData)[0].getAumLimit();
  }, [poolData]);

  return (
    <div className="min-h-screen px-4 pb-24 lg:pb-14 pt-4 lg:pt-0">
      <div className="mx-auto max-w-7xl">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mb-4 rounded-3xl bg-gradient-to-br from-[#1C2630]/50 to-[#131920]/50 p-4 lg:p-8 backdrop-blur-xl border border-white/5"
        >
          <div className="absolute inset-0 overflow-hidden rounded-3xl">
            <div className="absolute h-96 w-96 -left-48 -top-48 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute h-96 w-96 -right-48 -bottom-48 bg-orange-500/5 rounded-full blur-3xl animate-pulse delay-700" />
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row justify-between gap-8">
            {/* Left Content */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-4">LP Pool</h1>
              <p className="text-white/70 mb-6">
                The Liquidity Provider (LP) Pool acts as a counterparty to traders, providing liquidity for leveraged positions.
              </p>
              
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-black/20 rounded-2xl p-6 backdrop-blur-sm border border-white/5">
                  <p className="text-white/50 text-sm mb-2">Total Value Locked</p>
                  <p className="text-2xl font-bold text-white">${formatNumberCommas(tvl)}</p>
                </div>
                <div className="bg-black/20 rounded-2xl p-6 backdrop-blur-sm border border-white/5">
                  <p className="text-white/50 text-sm mb-2">LP Price</p>
                  <p className="text-2xl font-bold text-white">${lpPrice?.toFixed(3) || '0.000'}</p>
                </div>
                <div className="bg-black/20 rounded-2xl p-6 backdrop-blur-sm border border-white/5">
                  <p className="text-white/50 text-sm mb-2">Total LP Tokens</p>
                  <p className="text-2xl font-bold text-white">{formatNumberCommas(totalSupply || 0)}</p>
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Earn Trading Fees</h3>
                    <p className="text-white/50 text-sm">Earn a share of trading fees by providing liquidity to the pool</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Secure & Automated</h3>
                    <p className="text-white/50 text-sm">Smart contracts automatically manage risk and rebalance positions</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Instant Liquidity</h3>
                    <p className="text-white/50 text-sm">Provide and withdraw liquidity instantly without lockup periods</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Market Stats</h3>
                    <p className="text-white/50 text-sm">Access real-time analytics and performance metrics</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - User LP Info */}
            <div className="lg:w-[400px]">
              <LPTradePanel 
                lpPrice={lpPrice ?? 0} 
                poolAumUsd={tvl ?? 0} 
                lpTokenSupply={totalSupply ?? 0} 
              />
            </div>
          </div>
        </motion.div>

        {/* LP Visualizer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <LPVisualizer />
        </motion.div>

        {/* Token Allocation Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="rounded-3xl bg-[#0A0F14] backdrop-blur-xl border border-white/5 p-4 lg:p-6 relative overflow-hidden"
        >
          {/* Background Effects */}
          <div className="absolute inset-0">
            <BackgroundStars />
          </div>

          <div className="relative z-10">
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold text-white">Token Allocation</h2>
                <div className="flex items-center gap-2 text-white/50">
                  <span className="text-sm">Asset distribution across the pool</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 bg-[#1A1F26] rounded-xl px-4 py-3 border border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    <span className="text-white/50 text-sm">Total AUM</span>
                    <span className="text-white font-medium ml-auto">${formatNumberCommas(tvl)}</span>
                  </div>
                </div>
                <div className="flex-1 bg-[#1A1F26] rounded-xl px-4 py-3 border border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500/50" />
                    <span className="text-white/50 text-sm">AUM Limit</span>
                    <span className="text-white font-medium ml-auto">${formatNumberCommas(aumLimit)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-white/50 text-sm">
                    <th className="text-left pb-4">Token</th>
                    <th className="text-right pb-4">Pool Size</th>
                    <th className="text-right pb-4">Weight</th>
                    <th className="text-right pb-4">Utilization</th>
                    <th className="text-right pb-4">Hourly Fee</th>
                    <th className="text-right pb-4">Position Limits</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenAllocations.map((token, index) => {
                    const hourlyFee = poolData && Object.values(poolData)[0]?.getHourlyMarginFee(token?.symbol as TokenE);
                    const positionLimits = poolData && Object.values(poolData)[0]?.getPositionLimits(
                      token?.symbol as TokenE,
                      Number(pythPrices.find(p => p.symbol === token?.symbol)?.price?.price) || 0
                    );

                    return (
                      <motion.tr
                        key={token?.symbol}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 * index }}
                        className="border-t border-white/5 relative group hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="absolute inset-0 bg-orange-500/20 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                              <TokenIcon token={token?.symbol as TokenE} />
                            </div>
                            <div>
                              <p className="text-white font-medium">{token?.symbol}</p>
                              <p className="text-white/50 text-sm">{token?.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-right">
                          <p className="text-white font-medium">${token?.poolSize.usd.toLocaleString()}</p>
                          <p className="text-white/50 text-sm">
                            {token?.poolSize.native.toLocaleString()} {token?.symbol}
                          </p>
                        </td>
                        <td className="text-right">
                          <div className="inline-flex items-center gap-2 group/weight relative">
                            <span className={
                              token?.currentWeight && token?.targetWeight && token?.currentWeight > token?.targetWeight 
                                ? "text-orange-500" 
                                : "text-white"
                            }>
                              {token?.currentWeight.toFixed(2)}%
                            </span>
                            <span className="text-white/30">/</span>
                            <span className="text-white/50">{token?.targetWeight}%</span>
                            
                            {/* Weight tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/weight:opacity-100 transition-opacity pointer-events-none">
                              <div className="bg-[#1A1F26] text-white text-sm rounded-lg px-3 py-2 whitespace-nowrap">
                                Current / Target Weight
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-20 h-2 bg-[#1A1F26] rounded-full overflow-hidden">
                              <motion.div 
                                className={`h-full rounded-full ${
                                  Number(token?.utilization) > 80 
                                    ? 'bg-red-500' 
                                    : Number(token?.utilization) > 60 
                                      ? 'bg-yellow-500' 
                                      : 'bg-gradient-to-r from-orange-500 to-orange-400'
                                }`}
                                initial={{ width: 0 }}
                                animate={{ width: `${token?.utilization}%` }}
                                transition={{ duration: 1, delay: 0.2 * index }}
                              />
                            </div>
                            <span className="text-white min-w-[60px]">{token?.utilization}%</span>
                          </div>
                        </td>
                        <td className="text-right">
                          <span className="text-white">
                            {hourlyFee ? `${hourlyFee.toFixed(4)}%` : '-'}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-white text-sm">
                              Max: ${positionLimits?.max.toLocaleString()}
                            </span>
                            <span className="text-white/50 text-xs">
                              Current: ${positionLimits?.current.toLocaleString()}
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Enhanced Mobile Cards */}
            <div className="lg:hidden space-y-3">
              {tokenAllocations.map((token, index) => {
                const hourlyFee = poolData && Object.values(poolData)[0]?.getHourlyMarginFee(token?.symbol as TokenE);
                const positionLimits = poolData && Object.values(poolData)[0]?.getPositionLimits(
                  token?.symbol as TokenE,
                  Number(pythPrices.find(p => p.symbol === token?.symbol)?.price?.price) || 0
                );

                return (
                  <motion.div 
                    key={token?.symbol}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 * index }}
                    className="relative overflow-hidden bg-[#1A1F26] rounded-xl p-4 border border-white/5"
                  >
                    <div className="absolute inset-0">
                      <motion.div
                        className="absolute inset-0 bg-gradient-radial from-orange-500/[0.05] to-transparent"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 0.8, 0.5]
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      />
                    </div>

                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="relative">
                          <div className="absolute inset-0 bg-orange-500/20 blur-lg rounded-full" />
                          <TokenIcon token={token?.symbol as TokenE} />
                        </div>
                        <div>
                          <p className="text-white font-medium">{token?.symbol}</p>
                          <p className="text-white/50 text-sm">{token?.name}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-baseline">
                          <span className="text-white/50 text-sm">Pool Size</span>
                          <div className="text-right">
                            <p className="text-white font-medium">${token?.poolSize.usd.toLocaleString()}</p>
                            <p className="text-white/50 text-xs">
                              {token?.poolSize.native.toLocaleString()} {token?.symbol}
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-white/50 text-sm">Weight</span>
                          <div className="flex items-baseline gap-2">
                            <span className={
                              token?.currentWeight && token?.targetWeight && token?.currentWeight > token?.targetWeight 
                                ? "text-orange-500" 
                                : "text-white"
                            }>
                              {token?.currentWeight.toFixed(2)}%
                            </span>
                            <span className="text-white/30">/</span>
                            <span className="text-white/50">{token?.targetWeight}%</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 text-sm">Utilization</span>
                            <span className="text-white">{token?.utilization}%</span>
                          </div>
                          <motion.div 
                            className="w-full h-2 bg-[#0A0F14] rounded-full overflow-hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 * index }}
                          >
                            <motion.div 
                              className={`h-full rounded-full ${
                                Number(token?.utilization) > 80 
                                  ? 'bg-red-500' 
                                  : Number(token?.utilization) > 60 
                                    ? 'bg-yellow-500' 
                                    : 'bg-gradient-to-r from-orange-500 to-orange-400'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${token?.utilization}%` }}
                              transition={{ duration: 1, delay: 0.3 * index }}
                            />
                          </motion.div>
                        </div>

                        {/* New hourly fee section */}
                        <div className="flex justify-between items-center">
                          <span className="text-white/50 text-sm">Hourly Fee</span>
                          <span className="text-white">
                            {hourlyFee ? `${hourlyFee.toFixed(4)}%` : '-'}
                          </span>
                        </div>

                        {/* New position limits section */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 text-sm">Position Limits</span>
                            <span className="text-white">
                              ${positionLimits?.max.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 text-sm">Current Usage</span>
                            <span className="text-white/70">
                              ${positionLimits?.current.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default LiquidityHome;
