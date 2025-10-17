import { FC } from 'react';
import { TraderAccount } from '@/lib/TraderAccount';
import { formatCreatedDate } from '@/utils/dateUtils';

interface Props {
  trader: TraderAccount;
}

const CopyTradeStats: FC<Props> = ({ trader }) => {
  const createdDate = trader.createdOn ? 
    formatCreatedDate(trader.createdOn) :
    'Unknown';

  const totalFollowers = Number(trader.totalFollowers) || 0;
  const totalTrades = Number(trader.performanceMetrics?.totalTrades) || 0;
  const winRate = Number(trader.getWinRate()) * 100 || 0;
  const profitFactor = Number(trader.getProfitFactor()) || 0;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold truncate">
            {trader.owner?.toString?.()?.slice?.(0, 4)}...{trader.owner?.toString?.()?.slice?.(-4)}
          </h3>
          <p className="text-white/50 text-sm">
            Active {createdDate}
          </p>
        </div>
        <div className="bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-sm">
          {totalFollowers} followers
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-white/50 text-xs mb-1">Win Rate</p>
          <p className="text-white font-semibold">{winRate.toFixed(1)}%</p>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-white/50 text-xs mb-1">Total Trades</p>
          <p className="text-white font-semibold">{totalTrades}</p>
        </div>
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-white/50 text-xs mb-1">Profit Factor</p>
          <p className="text-white font-semibold">{profitFactor.toFixed(1)}x</p>
        </div>
      </div>
    </div>
  );
};

export default CopyTradeStats; 