import { FC, useMemo, useState, memo } from 'react';
import { useGlobalStore } from '@/stores/store';

import { TraderAccount } from '@/lib/TraderAccount';
import CopyTradingHero from '@/components/copyTrading/CopyTradingHero';

import CopyTradeModal from '@/components/modals/CopyTradeModal';
import { motion } from 'framer-motion';
import Link from 'next/link';
import TraderCard from '@/components/trader/TraderCard';
import { DepositAccount } from '@/lib/DepositAccount';


const NoDepositsState = memo<{ onBrowse: () => void }>(({ onBrowse }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5 }}
    className="mt-4 rounded-xl bg-[#1C2630] p-8"
  >
    <div className="flex flex-col items-center space-y-6">
      <div className="w-16 h-16 bg-[#232D38] rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-orange-500/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          <path d="M16 1l-4 4 4 4M8 23l4-4-4-4"/>
        </svg>
      </div>
      <div className="text-center max-w-md">
        <h3 className="text-xl font-semibold text-white mb-2">No Active Deposits</h3>
        <p className="text-white/60 mb-6">Start copy trading by selecting a trader and making your first deposit. Browse through our top traders and find the strategy that matches your goals.</p>
      </div>
      <button
        onClick={onBrowse}
        className="group relative px-8 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors"
      >
        Browse Traders
      </button>
    </div>
  </motion.div>
));
NoDepositsState.displayName = 'NoDepositsState';

const NoTradersState = memo(() => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5 }}
    className="mt-4 rounded-xl bg-[#1C2630] p-8"
  >
    <div className="flex flex-col items-center space-y-6">
      <div className="w-16 h-16 bg-[#232D38] rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-orange-500/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      </div>
      <div className="text-center max-w-md">
        <h3 className="text-xl font-semibold text-white mb-2">Become a Pro Trader</h3>
        <p className="text-white/60 mb-6">Start your journey as a copy trader and earn from your successful trades. Others will follow your strategies and you'll earn a share of their profits.</p>
      </div>
      <Link href="/earn" className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl blur opacity-30 group-hover:opacity-100 transition duration-200"></div>
        <button className="relative px-8 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors">
          Become a Trader
        </button>
      </Link>
    </div>
  </motion.div>
));
NoTradersState.displayName = 'NoTradersState';

const TraderGrid = memo<{
  traders: ReturnType<typeof useProcessedTraders>,
  deposits: ReturnType<typeof useProcessedDeposits>,
  showDepositsOnly: boolean,
  setShowDepositsOnly: (show: boolean) => void
}>(({ traders, deposits, showDepositsOnly, setShowDepositsOnly }) => {
  const filteredTraders = useMemo(() => {
    if (!showDepositsOnly) return traders;
    return traders.filter(trader => 
      deposits.some(d => d?.pool && d.pool === trader?.trader?.copyPool?.toString())
    );
  }, [traders, deposits, showDepositsOnly]);

  if (showDepositsOnly && filteredTraders.length === 0) {
    return <NoDepositsState onBrowse={() => setShowDepositsOnly(false)} />;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4"
    >
      {filteredTraders.map((trader) => (
        <TraderCard 
          key={trader!.key} 
          trader={trader} 
          deposits={deposits}
          showDepositsOnly={showDepositsOnly}
        />
      ))}
    </motion.div>
  );
});
TraderGrid.displayName = 'TraderGrid';

// Custom hooks to process data
const useProcessedTraders = (traderData: any) => {
  return useMemo(() => {
    if (!traderData || typeof traderData !== 'object') {
      return [];
    }
    
    try {
      return Object.entries(traderData)
        .map(([key, trader]) => {
          const traderAccount = trader as TraderAccount;
          if (!traderAccount) return null;

          return {
            key,
            trader: traderAccount,
            winRate: traderAccount?.getWinRate?.() * 100 || 0,
            profitFactor: traderAccount?.getProfitFactor?.() * 10000 || 0,
            totalFollowers: parseInt(traderAccount.totalFollowers?.toString() || '0', 10),
            totalTrades: parseInt(traderAccount.performanceMetrics?.totalTrades?.toString() || '0', 10),
            createdOn: traderAccount.createdOn
          };
        })
        .filter(Boolean);
    } catch (error) {
      console.error("Error processing trader data:", error);
      return [];
    }
  }, [traderData]);
};

const useProcessedDeposits = (deposits: DepositAccount[]) => {
  return useMemo(() => {
    if (!deposits || !Array.isArray(deposits)) {
      return [];
    }

    try {
      return deposits
        .filter(item => item && item.pool && item.owner)
        .map(item => {
          try {
            return {
              key: item.deposit,
              deposit: item,
              pool: item.pool.toString()
            };
          } catch (error) {
            return null;
          }
        })
        .filter(Boolean);
    } catch (error) {
      console.error("Error processing deposit data:", error);
      return [];
    }
  }, [deposits]);
};

const TraderHome: FC = () => {
  const { traderData, userData, poolData, setUserData, setTraderData } = useGlobalStore();
  const [showDepositsOnly, setShowDepositsOnly] = useState(false);
  
  const traders = useProcessedTraders(traderData);
  const deposits = useProcessedDeposits(userData?.deposits);

  return (
    <div className="min-h-screen px-4 overflow-x-hidden mb-24 md:pt-4 lg:pt-0 lg:mb-12">
      <div className="mx-auto max-w-7xl relative">
        <CopyTradingHero />
        
        {traders.length === 0 ? (
          <NoTradersState />
        ) : (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowDepositsOnly(!showDepositsOnly)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  showDepositsOnly 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {showDepositsOnly ? 'Show All Traders' : 'Show My Deposits'}
              </button>
            </div>
            <TraderGrid 
              traders={traders}
              deposits={deposits}
              showDepositsOnly={showDepositsOnly}
              setShowDepositsOnly={setShowDepositsOnly}
            />
          </>
        )}
        
        <CopyTradeModal poolData={poolData} setUserData={setUserData} setTraderData={setTraderData}/>
      </div>
    </div>
  );
};

export default memo(TraderHome);
