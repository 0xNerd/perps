'use client';

import { useModalStore } from '@/stores/useModalStore';
import { useWallet } from '@solana/wallet-adapter-react';


export default function WalletButton() {
  const { publicKey, connected } = useWallet();
  const openLoginModal = useModalStore(state => state.openLoginModal);

  const walletAddress = publicKey 
    ? `${publicKey.toString().slice(0, 4)}...${publicKey.toString().slice(-4)}`
    : '';

  return (
    <button
      onClick={openLoginModal}
      className="inline-flex justify-center items-center group border border-gray-600 
                 p-2 rounded-full hover:border-gray-500 transition-colors"
    >
      <span className="text-xs font-medium text-gray-100 group-hover:text-white px-1">
        {connected ? walletAddress : 'Connect Wallet'}
      </span>
    </button>
  );
}