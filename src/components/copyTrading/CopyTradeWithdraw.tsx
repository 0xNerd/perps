import { FC, useState } from 'react';
import { TraderAccount } from '@/lib/TraderAccount';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { withdrawCopyTradePool } from '@/actions/withdrawCT';
import { getIndexerUserData } from '@/hooks/storeHelpers/fetchUserData';
import { useGlobalStore } from '@/stores/store';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useModalStore } from '@/stores/useModalStore';
import { TokenE } from '@/lib/Token';
import { PublicKey } from '@solana/web3.js';

interface Props {
  trader: TraderAccount;
  onSuccess: () => Promise<void>;
  deposit: any; // Add proper type
}

const CopyTradeWithdraw: FC<Props> = ({ trader, onSuccess, deposit }) => {
  const [amount, setAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const wallet = useWallet();
  const { connection } = useConnection();
  const { openLoginModal, closeCopyTradeModal } = useModalStore();
  const { setUserData } = useGlobalStore();

  const handleWithdraw = async (withdrawAll: boolean = false) => {
    if (!wallet.publicKey) {
      toast.error('Please connect your wallet first');
      openLoginModal();
      return;
    }
    
    if (!amount && !withdrawAll) {
      toast.error('Please enter an amount to withdraw');
      return;
    }

    const withdrawAmount = withdrawAll ? 0 : parseFloat(amount);
    
    setIsLoading(true);
    try {
      await withdrawCopyTradePool(
        wallet,
        new PublicKey(trader.address),
        connection,
        withdrawAmount,
        TokenE.USDC,
        withdrawAll,
        () => getIndexerUserData(wallet.publicKey!),
        setUserData
      );

      toast.success(`Successfully ${withdrawAll ? 'withdrew all funds' : 'withdrew ' + amount + ' USDC'}`);
      setAmount('');
      
      // Call the onSuccess callback after transaction is confirmed
      await onSuccess();
      closeCopyTradeModal();
    } catch (error) {
      console.error('Withdraw error:', error);
      toast.error('Failed to withdraw: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const currentAmount = deposit ? (deposit.amountUsd / 1e6).toFixed(2) : '0.00';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4"
    >
      <div className="bg-white/5 rounded-lg p-4 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-white/60">Available to Withdraw</span>
          <span className="text-white font-medium">${currentAmount} USDC</span>
        </div>
        {deposit?.profitShare && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-white/60">Total Profit</span>
            <span className={`text-sm font-medium ${
              parseFloat(deposit.profitShare) >= 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              {deposit.profitShare} USDC
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm text-white/60">Amount (USDC)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          max={currentAmount}
          className="w-full bg-black/20 rounded-lg p-3 text-white outline-none focus:ring-2 focus:ring-orange-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => handleWithdraw(false)}
          disabled={isLoading || !amount || parseFloat(amount) > parseFloat(currentAmount)}
          className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          {isLoading ? 'Processing...' : 'Withdraw'}
        </button>

        <button
          onClick={() => handleWithdraw(true)}
          disabled={isLoading || parseFloat(currentAmount) <= 0}
          className="w-full bg-white/5 text-white rounded-lg py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
        >
          Withdraw All
        </button>
      </div>
    </motion.div>
  );
};

export default CopyTradeWithdraw; 