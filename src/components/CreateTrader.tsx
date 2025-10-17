'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import toast from 'react-hot-toast'
import { createTrader } from '@/actions/createTrader'
import { HeaderHome } from '@/components/HeaderHome'
import { useGlobalStore } from '@/stores/store'
import { TraderAccount } from '@/lib/TraderAccount'
import { FooterHome } from '@/components/FooterHome'
import router from 'next/router'
import { POOL_CONFIG } from '@/utils/constants'

interface FlywheelStepProps {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface FeaturePointProps {
  title: string;
  description: string;
}

interface TraderCardProps {
  trader: TraderAccount;
}

const DUMMY_TRADERS = [
  new TraderAccount({
    owner: "Trading Legend",
    trader: "trader1",
    copyPool: "100000",
    currentFollowers: 156,
    currentAumUsd: 100000,
    totalProfitUsd: 250000,
    totalLossUsd: 50000,
    totalTrades: 842,
    totalWins: 632,
    totalLosses: 210,
    winRate: 0.75,
    createdOn: "2024-09-15",
    isActive: true
  }),
  new TraderAccount({
    owner: "Alpha Finder",
    trader: "trader2", 
    copyPool: "250000",
    currentFollowers: 284,
    currentAumUsd: 250000,
    totalProfitUsd: 480000,
    totalLossUsd: 120000,
    totalTrades: 1245,
    totalWins: 871,
    totalLosses: 374,
    winRate: 0.75,
    createdOn: "2024-08-01",
    isActive: true
  }),
  new TraderAccount({
    owner: "Crypto Sage",
    trader: "trader3",
    currentFollowers: 198,
    currentAumUsd: 175000,
    copyPool: "175000",
    totalProfitUsd: 320000,
    totalLossUsd: 80000,
    totalTrades: 965,
    totalWins: 724,
    totalLosses: 241,
    winRate: 0.75,
    createdOn: "2024-10-01",
    isActive: true
  })
];

const TradeIcon = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const FollowersIcon = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const EarnIcon = () => (
  <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const FlywheelStep: React.FC<FlywheelStepProps> = ({ number, title, description, icon }) => (
  <div className="relative p-6 bg-black/20 rounded-2xl border border-white/5">
    <div className="text-orange-500/50 text-sm font-mono mb-4">{number}</div>
    <div className="w-12 h-12 mb-4 text-orange-500">{icon}</div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-white/60">{description}</p>
  </div>
);

const FeaturePoint: React.FC<FeaturePointProps> = ({ title, description }) => (
  
  <div className="flex gap-4">
    <div className="w-8 h-8 shrink-0 rounded-full bg-orange-500/10 flex items-center justify-center">
      <svg className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <div>
      <h4 className="text-white font-medium mb-1">{title}</h4>
      <p className="text-white/60 text-sm">{description}</p>
    </div>
  </div>
);

const GrowthVisualizer = () => {
  const [monthsActive, setMonthsActive] = useState(6)
  
  const stats = {
    followers: Math.floor(Math.pow(monthsActive, 1.5) * 10),
    poolSize: Math.floor(Math.pow(monthsActive, 1.8) * 5000),
    totalEarned: Math.floor(Math.pow(monthsActive, 1.6) * 1000),
  }

  return (
    <div className="space-y-8">
      <div>
        <label className="text-sm text-white/60 mb-2 block">Months as Leader</label>
        <input
          type="range"
          min="1"
          max="24"
          value={monthsActive}
          onChange={(e) => setMonthsActive(Number(e.target.value))}
          className="w-full accent-orange-500"
        />
        <div className="text-right text-sm text-white/60">{monthsActive} months</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-black/30 rounded-xl p-4 text-center">
          <div className="text-xl sm:text-2xl font-bold text-orange-500">{stats.followers}</div>
          <div className="text-xs sm:text-sm text-white/60">Active Followers</div>
        </div>
        <div className="bg-black/30 rounded-xl p-4 text-center">
          <div className="text-xl sm:text-2xl font-bold text-orange-500">
            ${(stats.poolSize / 1000).toFixed(1)}K
          </div>
          <div className="text-xs sm:text-sm text-white/60">Pool Size</div>
        </div>
        <div className="bg-black/30 rounded-xl p-4 text-center">
          <div className="text-xl sm:text-2xl font-bold text-orange-500">
            ${(stats.totalEarned / 1000).toFixed(1)}K
          </div>
          <div className="text-xs sm:text-sm text-white/60">Total Earned</div>
        </div>
      </div>

      <div className="relative h-32 bg-black/30 rounded-xl overflow-hidden">
        <div 
          className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-orange-500/20 to-purple-500/20"
          style={{ 
            height: `${(monthsActive / 24) * 100}%`,
            transition: 'height 0.3s ease-out'
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white">{Math.floor((monthsActive / 24) * 100)}%</div>
            <div className="text-xs sm:text-sm text-white/60">Growth Potential</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const TraderCard: React.FC<TraderCardProps> = ({ trader }) => (
  <div className="bg-black/20 rounded-2xl p-6 border border-white/5 hover:border-orange-500/20 transition-all duration-300">
    <div className="flex items-center gap-4 mb-6">
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500/20 to-purple-500/20 flex items-center justify-center">
        <span className="text-xl font-bold text-white">{trader.owner.charAt(0)}</span>
      </div>
      <div>
        <h4 className="text-white font-medium">{trader.owner.slice(0, 10)}...</h4>
        <p className="text-white/60 text-sm">Active since {new Date(trader.createdOn).toLocaleDateString()}</p>
      </div>
    </div>
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-black/20 rounded-lg p-3">
          <div className="text-lg font-bold text-orange-500">{(trader.getWinRate() * 100).toFixed(1)}%</div>
          <div className="text-sm text-white/60">Win Rate</div>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <div className="text-lg font-bold text-orange-500">{trader.getProfitFactor().toFixed(2)}x</div>
          <div className="text-sm text-white/60">Profit Factor</div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-white/60">Copy Pool Size</span>
          <span className="text-white">${parseInt(trader.copyPool).toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/60">Total Followers</span>
          <span className="text-white">{trader.totalFollowers}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-white/60">Total Trades</span>
          <span className="text-white">{trader.performanceMetrics.totalTrades}</span>
        </div>
      </div>
    </div>
  </div>
);

export default function CreateTrader() {
  const { connected } = useWallet()
  const walletContextState = useWallet()
  const { connection } = useConnection()
  const [isLoading, setIsLoading] = useState(false)
  const { traderData, poolData } = useGlobalStore()

  const handleCreateTrader = async () => {
    if (!connected) {
      toast.error('Please connect your wallet first')
      return
    }
    setIsLoading(true)
    const txid = await createTrader(walletContextState, connection, poolData[POOL_CONFIG.poolAddress.toBase58()]);

    const latestBlockhash = await connection.getLatestBlockhash();
    await connection.confirmTransaction({
      signature: txid!,
      blockhash: latestBlockhash.blockhash,
      lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
    }, 'finalized');

    router.push('/copy')
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen relative">
      {/* Background gradient that spans entire page */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-gradient-to-br from-black via-black to-[#1C2630]"
          style={{ 
            backgroundSize: '400% 400%',
            animation: 'gradient 15s ease infinite',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-500/10 via-purple-500/5 to-transparent animate-pulse" />
      </div>
      <HeaderHome />
      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="h-screen flex items-center justify-center">
          
          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-orange-500 to-purple-500 text-transparent bg-clip-text">
                Lead the Future of Trading
              </h1>
              <p className="text-xl md:text-2xl text-white/70 mb-8 max-w-2xl mx-auto">
                Transform your trading expertise into a thriving business. Earn performance fees while others follow your success.
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateTrader}
                disabled={isLoading || !connected}
                className="relative px-8 py-4 bg-orange-500 text-white rounded-xl font-semibold text-lg hover:bg-orange-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-orange-500/20 rounded-xl blur-md transition-all duration-300" />
                <span className="relative">
                  {isLoading ? 'Creating...' : 'Become a Leader'}
                </span>
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Flywheel Effect Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold text-white mb-4">The Growth Flywheel</h2>
              <p className="text-xl text-white/60">Watch your success compound over time</p>
            </motion.div>

            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/5 rounded-3xl blur-2xl" />
              <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 p-8">
                <FlywheelStep
                  number="01"
                  title="Trade Successfully"
                  description="Execute your strategy and build a track record"
                  icon={<TradeIcon />}
                />
                <FlywheelStep
                  number="02"
                  title="Attract Followers"
                  description="As you perform, more traders copy your positions"
                  icon={<FollowersIcon />}
                />
                <FlywheelStep
                  number="03"
                  title="Earn More"
                  description="Generate fees from a growing pool of capital"
                  icon={<EarnIcon />}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Performance Fee Calculator */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-white mb-6">
                  Maximize Your Earnings
                </h2>
                <p className="text-lg text-white/60 mb-8">
                  Our performance fee structure aligns your success with your followers. The better you perform, the more you both earn.
                </p>
                <div className="space-y-4">
                  <FeaturePoint title="10% Performance Fee" description="Earn 10% of the profits you generate for your followers" />
                  <FeaturePoint title="No Management Fees" description="Focus on performance - earn when your followers win" />
                  <FeaturePoint title="Instant Payments" description="Fees are automatically distributed after each profitable trade" />
                </div>
              </div>
              <div className="bg-black/20 rounded-2xl p-8">
                <GrowthVisualizer />
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Section */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-white text-center mb-12">
              Join Our Top Traders
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {DUMMY_TRADERS.map((trader) => (
                <TraderCard key={trader.address} trader={trader} />
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Lead?
            </h2>
            <p className="text-xl text-white/60 mb-8">
              Join the next generation of trading leaders and start earning from your expertise
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCreateTrader}
              disabled={isLoading || !connected}
              className="relative px-8 py-4 bg-orange-500 text-white rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 bg-orange-500/20 rounded-xl blur-md" />
              <span className="relative">
                {isLoading ? 'Creating...' : 'Create Trader Account'}
              </span>
            </motion.button>
          </div>
        </section>

        <FooterHome />
      </div>

      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% 50% }
          50% { background-position: 100% 50% }
          100% { background-position: 0% 50% }
        }
      `}</style>
    </div>
  )
}