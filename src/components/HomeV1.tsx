'use client';

import { FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useGlobalStore } from '@/stores/store';
import { formatNumber } from '@/utils/formatters';
import { TokenE, getTokenIcon } from "@/lib/Token";
import { HeaderHome } from './HeaderHome';
import { formatVolume } from '@/utils/utils';
import { FooterHome } from './FooterHome';
import { getMarketData, MarketData } from '@/hooks/storeHelpers/fetchMarkets';

const PerpsHome: FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [marketData, setMarketData] = useState<Record<string, MarketData>>({});

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const data = await getMarketData();
        setMarketData(data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      }
    };
    fetchMarketData();
  }, []);
  

  return (
    <div className="min-h-screen bg-black relative">
      {/* Animated background that spans the entire page */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute h-[800px] w-[800px] -left-[400px] top-0 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute h-[600px] w-[600px] right-0 top-1/3 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute h-[800px] w-[800px] -right-[400px] bottom-0 bg-orange-500/10 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      <HeaderHome />

      {/* Hero Section - More compact */}
      <section className="relative h-[85vh] flex items-center justify-center">
        <div className="relative max-w-7xl mx-auto px-4 w-full text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 1 }}
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full blur-xl opacity-50" />
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="w-16 h-16">{getTokenIcon(TokenE.BTC)}</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <h1 className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600 mb-4">
              PERPS
            </h1>
            <p className="text-xl md:text-2xl text-white/80">Pure Bitcoin Perpetuals</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex gap-4 justify-center"
          >
            <Link href="/trade">
              <button className="px-8 py-4 bg-orange-500 hover:bg-orange-600 rounded-xl text-white font-bold text-lg transition-all">
                Start Trading
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Live Bitcoin Section */}
      <section className="py-8 md:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-4 md:p-8 border border-orange-500/20">
            <div className="grid md:grid-cols-2 gap-4 md:gap-8">
              {/* Price and Stats Column */}
              <div className="space-y-4 md:space-y-8">
                <div>
                  <div className="flex items-center gap-2 md:gap-4 mb-2 md:mb-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-500 text-xs md:text-sm font-medium">Live Bitcoin Price</span>
                  </div>
                  <div className="text-3xl md:text-5xl lg:text-6xl font-bold text-orange-500 mb-2 font-mono tracking-tight break-all">
                    ${formatNumber(marketData?.BTC?.price || 0)}
                  </div>
                  <div className="flex items-center gap-2 text-sm md:text-base">
                    <span className={marketData?.BTC?.percentageChange24h >= 0 ? "text-green-500" : "text-red-500"}>
                      {marketData?.BTC?.percentageChange24h >= 0 ? "+" : ""}
                      {marketData?.BTC?.percentageChange24h?.toFixed(2)}%
                    </span>
                    <span className="text-white/40">24h change</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 md:gap-6">
                  <div className="bg-white/5 rounded-xl p-3 md:p-4">
                    <div className="text-lg md:text-2xl font-bold text-orange-500 mb-1 break-all">
                      {formatVolume(marketData?.BTC?.volume24h || 0)}
                    </div>
                    <p className="text-white/60 text-xs md:text-sm">24h Volume</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 md:p-4">
                    <div className="text-lg md:text-2xl font-bold text-orange-500 mb-1">100x</div>
                    <p className="text-white/60 text-xs md:text-sm">Max Leverage</p>
                  </div>
                </div>

                <div className="flex gap-2 md:gap-4">
                  <Link href="/trade" className="flex-1 md:flex-none">
                    <button className="w-full md:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-orange-500 hover:bg-orange-600 rounded-xl text-white text-sm md:text-base font-semibold transition-all">
                      Trade Now
                    </button>
                  </Link>
                  <Link href="/copy" className="flex-1 md:flex-none">
                    <button className="w-full md:w-auto px-4 md:px-6 py-2.5 md:py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white text-sm md:text-base font-semibold transition-all border border-orange-500/20">
                      Copy Trade
                    </button>
                  </Link>
                </div>
              </div>

              {/* Stylized Chart Column */}
              <div className="relative h-[200px] md:h-[300px] flex items-end mt-4 md:mt-0">
                {/* Outer container with rounded corners and overflow control */}
                <div className="absolute inset-0 rounded-xl overflow-hidden">
                  {/* Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-t from-orange-500/10 to-transparent" />
                  
                  {/* Animated Chart Lines Container */}
                  <div className="absolute inset-0 flex items-end">
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 bg-orange-500/20 rounded-t-sm"
                        initial={{ height: '40%' }}
                        animate={{ 
                          height: `${30 + Math.sin(i * 0.5) * 20 + Math.random() * 20}%`,
                        }}
                        transition={{
                          repeat: Infinity,
                          repeatType: "reverse",
                          duration: 2 + Math.random() * 2,
                          delay: i * 0.1,
                        }}
                      />
                    ))}
                  </div>

                  {/* Price Line */}
                  <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-orange-500/30" />
                </div>
                
                {/* Time Labels - Outside overflow container but inside main container */}
                <div className="absolute bottom-2 left-0 right-0 flex justify-between text-white/40 text-xs md:text-sm px-6">
                  <span>24h</span>
                  <span>12h</span>
                  <span>Now</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trading Features */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Trade with <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">Confidence</span>
            </h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Experience the power of peer-to-pool trading with deep liquidity and zero exposure to altcoin volatility
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white/5 rounded-2xl p-8 backdrop-blur-sm border border-orange-500/20 hover:border-orange-500/40 transition-colors">
              <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Lightning Fast</h3>
              <p className="text-white/60">Execute trades instantly with Solana's sub-second finality</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-8 backdrop-blur-sm border border-orange-500/20 hover:border-orange-500/40 transition-colors">
              <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Deep Liquidity</h3>
              <p className="text-white/60">Trade any size with minimal slippage through our peer-to-pool model</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-8 backdrop-blur-sm border border-orange-500/20 hover:border-orange-500/40 transition-colors">
              <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Advanced Orders</h3>
              <p className="text-white/60">Take control with limit orders, stop-losses, and take-profit features</p>
            </div>
          </div>
        </div>
      </section>

      {/* Copy Trading Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-gradient-to-r from-orange-500/10 to-purple-500/10 rounded-3xl p-8 md:p-12 backdrop-blur-xl border border-orange-500/20">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                  </span>
                  Exclusive Feature
                </div>
                <h2 className="text-4xl font-bold text-white mb-6">Copy Trading</h2>
                <p className="text-lg text-white/70 mb-8">
                  Follow top-performing traders and automatically copy their strategies. Start with as little as 0.1 SOL.
                </p>
                <Link href="/copy">
                  <button className="px-6 py-3 bg-orange-500 hover:bg-orange-600 rounded-xl text-white font-semibold transition-all">
                    Start Copy Trading
                  </button>
                </Link>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-white/5 border border-orange-500/20 p-6 transform rotate-3">
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-orange-500/20" />
                          <div className="text-white font-medium">Trader {i}</div>
                        </div>
                        <div className="text-green-500">+{42 + i}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Documentation Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Technical Documentation
              </div>
              <h2 className="text-4xl font-bold text-white mb-6">Detailed Protocol Specifications</h2>
              <p className="text-lg text-white/70 mb-8">
                Dive deep into our comprehensive documentation covering everything from market mechanics to advanced trading features. Built for traders and developers alike.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="">
                  <button className="w-full sm:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 rounded-xl text-white font-semibold transition-all">
                    Read Documentation
                  </button>
                </Link>
                <button 
                  className="w-full sm:w-auto px-6 py-3 bg-white/5 rounded-xl text-white/40 font-semibold transition-all border border-orange-500/20 cursor-not-allowed"
                  disabled
                >
                  API Reference (Soon)
                </button>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-white/5 border border-orange-500/20 p-6 transform -rotate-3">
                <div className="space-y-4">
                  {[
                    { title: "Protocol Overview", desc: "Market mechanics and core concepts" },
                    { title: "Trading Guide", desc: "Order types and position management" },
                    { title: "Smart Contracts", desc: "Technical specifications and audits" },
                    { title: "Integration Guide", desc: "API documentation and examples" }
                  ].map((item, i) => (
                    <div key={i} className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                      <div className="text-white font-medium mb-1">{item.title}</div>
                      <div className="text-white/60 text-sm">{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Start Trading in Minutes</h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              Choose your path: direct trading or copy trading
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Connect Wallet",
                description: "Connect your Solana wallet",
                icon: (
                  <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                )
              },
              {
                step: "02",
                title: "Choose Your Style",
                description: "Trade directly or copy top performers",
                icon: (
                  <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                  </svg>
                )
              },
              {
                step: "03",
                title: "Place Your Trade",
                description: "Use BTC for longs, USDC for shorts",
                icon: (
                  <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                )
              }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="relative bg-white/5 rounded-2xl p-8 border border-orange-500/20">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-6">
                    {item.icon}
                  </div>
                  <div className="text-sm text-orange-500 font-medium mb-2">Step {item.step}</div>
                  <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
                  <p className="text-white/60">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FooterHome />
    </div>
  );
};

export default PerpsHome;