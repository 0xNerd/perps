import { FC, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useModalStore } from '@/stores/useModalStore';
import { formatCreatedDate } from '@/utils/dateUtils';
import { DepositAccount } from '@/lib/DepositAccount';

interface TraderCardProps {
  trader: any;
  deposits: any[];
  showDepositsOnly: boolean;
}

export const TraderCard: FC<TraderCardProps> = ({ trader, deposits, showDepositsOnly }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const userDeposit = useMemo(() => {
    
    if (!deposits || !deposits.length) return null;
    
    const deposit = deposits.find((d) => {
      return d.pool?.toString() === trader.trader.copyPool?.toString();
    });
    
    return deposit?.deposit;
  }, [deposits, trader]);

  const depositStats = useMemo(() => {
    if (!userDeposit || !(userDeposit instanceof DepositAccount)) {
      return null;
    }
    const stats = userDeposit.getEnhancedStats();
    return stats;
  }, [userDeposit]);

  const createdDate = trader.createdOn ? 
    formatCreatedDate(trader.createdOn) :
    'Unknown';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening when expanding
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      onClick={() => useModalStore.getState().openCopyTradeModal(trader.trader, userDeposit)}
      className="bg-black/20 backdrop-blur-sm rounded-2xl p-4 sm:p-6 hover:ring-2 hover:ring-orange-500/20 transition-all duration-300 cursor-pointer relative group"
    >
      {showDepositsOnly ? (
        // Deposit View
        userDeposit && depositStats && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-6 gap-4 sm:gap-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500/20 to-purple-500/20 flex items-center justify-center">
                  <span className="text-lg font-bold text-white">
                    {trader.trader.owner?.toString?.()?.charAt(0) || '0'}
                  </span>
                </div>
                <div>
                  <h3 className="text-white font-semibold">
                    {trader.trader.owner?.toString?.()?.slice?.(0, 4) || '0000'}...
                    {trader.trader.owner?.toString?.()?.slice?.(-4) || '0000'}
                  </h3>
                  <p className="text-white/50 text-sm">
                    Opened {formatCreatedDate(userDeposit.lastUpdateTs * 1000)}
                  </p>
                </div>
              </div>
              <div className="bg-green-500/10 text-green-500 px-4 py-1.5 rounded-full text-sm font-medium self-start">
                ${(userDeposit.amountUsd / 1e6).toFixed(2)}
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-4 mb-6 backdrop-blur-sm border border-white/5">
              <button 
                onClick={handleClick}
                className="w-full flex justify-between items-center mb-4 hover:opacity-80 transition-opacity"
              >
                <div className="flex items-center gap-2">
                  <span className="text-white text-sm font-medium">Position Details</span>
                  <svg 
                    className={`w-4 h-4 text-white/50 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <span className="text-white font-semibold">
                  {depositStats.totalValue}
                </span>
              </button>

              <motion.div 
                initial={false}
                animate={{ height: isExpanded ? 'auto' : 0 }}
                className="overflow-hidden"
              >
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">Entry:</span>
                    <span className="text-white/70 text-xs">
                      {formatCreatedDate(userDeposit.lastUpdateTs * 1000)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">PnL:</span>
                    <span className={`text-xs ${
                      Number(depositStats.profitShare.replace(/[^0-9.-]+/g, '')) > 0 
                        ? 'text-green-400' 
                        : Number(depositStats.profitShare.replace(/[^0-9.-]+/g, '')) < 0 
                          ? 'text-red-400' 
                          : 'text-white/70'
                    }`}>
                      {depositStats.profitShare} ({depositStats.profitPercentage})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">ROI:</span>
                    <span className={`text-xs ${
                      Number(depositStats.roi.replace(/[^0-9.-]+/g, '')) > 0 
                        ? 'text-green-400' 
                        : Number(depositStats.roi.replace(/[^0-9.-]+/g, '')) < 0 
                          ? 'text-red-400' 
                          : 'text-white/70'
                    }`}>
                      {depositStats.roi}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">High Water:</span>
                    <span className="text-green-500/70 text-xs">
                      {depositStats.highWaterMark}
                    </span>
                  </div>
                  {depositStats.isAtATH && (
                    <div className="text-center mt-2">
                      <span className="text-green-400 text-xs">All Time High!</span>
                    </div>
                  )}
                </div>
              </motion.div>

              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-orange-500 to-purple-500 rounded-full"
                  style={{ 
                    width: `${Math.min(100, (Number(depositStats.totalValue.replace(/[^0-9.-]+/g, '')) / Number(depositStats.highWaterMark.replace(/[^0-9.-]+/g, ''))) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl py-2.5 font-medium hover:opacity-90 transition-opacity">
                Manage Position
              </button>
              <button className="px-4 py-2.5 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
              </button>
            </div>
          </>
        )
      ) : (
        // Regular Trader View
        <>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-6 gap-4 sm:gap-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500/20 to-purple-500/20 flex items-center justify-center">
                <span className="text-lg font-bold text-white">
                  {trader.trader.owner?.toString?.()?.charAt(0) || '0'}
                </span>
              </div>
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  {trader.trader.owner?.toString?.()?.slice?.(0, 4) || '0000'}...
                  {trader.trader.owner?.toString?.()?.slice?.(-4) || '0000'}
                  {userDeposit && (
                    <svg className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                    </svg>
                  )}
                </h3>
                <p className="text-white/50 text-sm">
                  Active {createdDate}
                </p>
              </div>
            </div>
            <div className="bg-orange-500/10 text-orange-500 px-4 py-1.5 rounded-full text-sm font-medium self-start">
              {trader.totalFollowers || 0} followers
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
            <div className="bg-white/5 rounded-xl p-3 sm:p-4">
              <p className="text-white/50 text-xs mb-1">Win Rate</p>
              <p className="text-white font-semibold text-base sm:text-lg">{trader.winRate.toFixed(1)}%</p>
            </div>
            <div className="bg-white/5 rounded-xl p-3 sm:p-4">
              <p className="text-white/50 text-xs mb-1">Trades</p>
              <p className="text-white font-semibold text-base sm:text-lg">{trader.totalTrades}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-3 sm:p-4 col-span-2 sm:col-span-1">
              <p className="text-white/50 text-xs mb-1">Profit Factor</p>
              <p className="text-white font-semibold text-base sm:text-lg">{(trader.profitFactor / 10000).toFixed(1)}x</p>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-3">
            <button className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl py-2 sm:py-2.5 text-sm sm:text-base font-medium hover:opacity-90 transition-opacity relative group">
              {userDeposit ? 'Manage Position' : 'Copy Trade'}
              {userDeposit && (
                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black/90 text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-sm">
                  Your deposit: ${(userDeposit.amountUsd / 1e6).toFixed(2)}
                </div>
              )}
            </button>
            <button className="px-3 sm:px-4 py-2 sm:py-2.5 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M12 5v14M5 12h14"/>
              </svg>
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default TraderCard;