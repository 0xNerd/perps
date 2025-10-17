import { FC, useState } from 'react';
import { TraderAccount } from '@/lib/TraderAccount';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { TokenE } from '@/lib/Token';
import { depositCopyTradePool } from '@/actions/depositCT';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useModalStore } from '@/stores/useModalStore';
import { PublicKey } from '@solana/web3.js';
import { PoolAccount } from '@/lib/PoolAccount';

interface Props {
  trader: TraderAccount;
  poolData: Record<string, PoolAccount>;
  onSuccess: () => Promise<void>;
  deposit?: any; // Add type for existing deposit if needed
}

const CopyTradeDeposit: FC<Props> = ({ trader, onSuccess, deposit }) => {
  const [amount, setAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const wallet = useWallet();
  const { connection } = useConnection();
  const { openLoginModal, closeCopyTradeModal } = useModalStore();

  const handleDeposit = async () => {
    if (!wallet.publicKey) {
      toast.error('Please connect your wallet first');
      openLoginModal();
      return;
    }

    if (!amount) {
      toast.error('Please enter an amount to deposit');
      return;
    }
    
    setIsLoading(true);
    try {
      const txid = await depositCopyTradePool(
        wallet,
        new PublicKey(trader.address),
        connection,
        TokenE.USDC,
        parseFloat(amount)
      );

      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature: txid!,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
      }, 'finalized');

      toast.success(`Successfully deposited ${amount} USDC`);
      setAmount('');
      
      // Call the onSuccess callback after transaction is confirmed
      await onSuccess();
      closeCopyTradeModal();
    } catch (error) {
      console.error('Deposit error:', error);
      toast.error('Failed to deposit: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4"
    >
      {deposit && (
        <div className="bg-white/5 rounded-lg p-3 text-sm text-white/60">
          Current Position: ${(deposit.amountUsd / 1e6).toFixed(2)} USDC
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm text-white/60">Amount (USDC)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="w-full bg-black/20 rounded-lg p-3 text-white outline-none focus:ring-2 focus:ring-orange-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>

      <button
        onClick={handleDeposit}
        disabled={isLoading || !amount}
        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
      >
        {isLoading ? 'Processing...' : deposit ? 'Add Funds' : 'Deposit'}
      </button>
    </motion.div>
  );
};

export default CopyTradeDeposit; 