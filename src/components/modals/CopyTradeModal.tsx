import { FC, useState, useCallback } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useModalStore } from '@/stores/useModalStore';
import { motion, AnimatePresence } from 'framer-motion';
import CopyTradeDeposit from '@/components/copyTrading/CopyTradeDeposit';
import CopyTradeWithdraw from '@/components/copyTrading/CopyTradeWithdraw';
import CopyTradeStats from '@/components/copyTrading/CopyTradeStats';
import { usePreventScroll } from '@/hooks/usePreventScroll';
import { PoolAccount } from '@/lib/PoolAccount';
import { UserAccount } from '@/lib/UserAccount';
import { getAllUserData } from '@/hooks/storeHelpers/fetchUserData';
import { fetchAllTraders } from "@/utils/retrieveData";
import { TraderAccount } from '@/lib/TraderAccount';

const CopyTradeModal: FC<{ 
  poolData: Record<string, PoolAccount>, 
  setUserData: (user: UserAccount) => void,
  setTraderData: (trader: Record<string, TraderAccount>) => void
}> = ({ poolData, setUserData, setTraderData }) => {
  const { isCopyTradeModalOpen, selectedTrader, closeCopyTradeModal, selectedDeposit } = useModalStore();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const { connection } = useConnection();
  const wallet = useWallet();

  // Callback to handle successful transactions
  const handleTransactionSuccess = useCallback(async () => {
    const uData = await getAllUserData(connection, wallet.publicKey!, poolData);
    const tData = await fetchAllTraders();
    setUserData(uData);
    setTraderData(tData);
  }, [setUserData, connection, wallet.publicKey, poolData, setTraderData]);

  usePreventScroll(isCopyTradeModalOpen);

  if (!selectedTrader) return null;

  return (
    <AnimatePresence>
      {isCopyTradeModalOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] md:p-4 md:flex md:items-center md:justify-center bg-black/70 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            className="fixed bottom-0 w-full md:static md:max-w-2xl bg-[#1C2630] rounded-t-2xl md:rounded-2xl shadow-xl border border-white/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h2 className="text-xl font-bold text-white">Copy Trade Settings</h2>
                {selectedDeposit && (
                  <p className="text-white/50 text-sm mt-1">
                    Current Position: ${(selectedDeposit.amountUsd / 1e6).toFixed(2)}
                  </p>
                )}
              </div>
              <button 
                onClick={closeCopyTradeModal} 
                className="p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Trader Stats */}
            <CopyTradeStats trader={selectedTrader} />

            {/* Tab Selector */}
            <div className="p-6 pt-0">
              <div className="bg-white/5 p-1 rounded-xl grid grid-cols-2 gap-1">
                <button
                  onClick={() => setActiveTab('deposit')}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-all ${
                    activeTab === 'deposit' 
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg' 
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {selectedDeposit ? 'Add Funds' : 'Deposit'}
                </button>
                <button
                  onClick={() => setActiveTab('withdraw')}
                  disabled={!selectedDeposit}
                  className={`px-4 py-2.5 rounded-lg font-medium transition-all ${
                    activeTab === 'withdraw'
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg'
                      : !selectedDeposit
                        ? 'text-white/20 cursor-not-allowed'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Withdraw
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 pt-0">
              <AnimatePresence mode="wait">
                {activeTab === 'deposit' ? (
                  <CopyTradeDeposit 
                    key="deposit" 
                    trader={selectedTrader}
                    poolData={poolData}
                    onSuccess={handleTransactionSuccess}
                  />
                ) : (
                  <CopyTradeWithdraw 
                    key="withdraw" 
                    trader={selectedTrader}
                    onSuccess={handleTransactionSuccess}
                    deposit={selectedDeposit}
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CopyTradeModal;