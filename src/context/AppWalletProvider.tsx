'use client';

import React, { useMemo, useEffect, useState } from 'react';
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
} from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, LedgerWalletAdapter, SolflareWalletAdapter, TrustWalletAdapter } from '@solana/wallet-adapter-wallets';
import { useHydrateStore } from '@/hooks/useHydrateStore';
import { PublicKey } from '@solana/web3.js';

// Default styles that can be overridden by your app
require('@solana/wallet-adapter-react-ui/styles.css');

// Create a wrapper component to handle wallet changes
function WalletChangeProvider({ children }: { children: React.ReactNode }) {
  const { publicKey, connected, wallet } = useWallet();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkForAccountChange = async () => {
      try {
        if (!window.solana || !connected || !wallet) return;

        // Try to reconnect with onlyIfTrusted to get the latest publicKey
        await window.solana.connect({ onlyIfTrusted: true });
        const newKey = window.solana.publicKey?.toBase58();
        const currentKey = publicKey?.toBase58();

        if (newKey && currentKey && newKey !== currentKey) {
          console.log('Account changed:', newKey);
          
          // Instead of disconnecting, trigger a wallet adapter update
          // @ts-ignore - accessing internal wallet adapter method
          if (wallet.adapter && typeof wallet.adapter.emit === 'function') {
            wallet.adapter.emit('connect', new PublicKey(newKey));
          }

          // You can add additional logic here:
          // - Clear user state
          // - Trigger re-authentication
          // - Show notification
        }
      } catch (error) {
        // Ignore errors from onlyIfTrusted connection attempts
        if (error instanceof Error && 
            !error.message.includes('User rejected the request')) {
          console.error('Error checking for account change:', error);
        }
      }
    };

    // Poll for account changes every second
    const intervalId = setInterval(checkForAccountChange, 1000);

    return () => clearInterval(intervalId);
  }, [publicKey, connected, wallet]);

  return <>{children}</>;
}

export default function AppWalletProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const endpoint = process.env.NEXT_PUBLIC_RPC_URL!;
  const wallets = useMemo(() => [
    new PhantomWalletAdapter(),
    new LedgerWalletAdapter(),
    new SolflareWalletAdapter(),
    new TrustWalletAdapter()
  ], []);

  // Global error handler to suppress console errors
  useEffect(() => {
    const originalConsoleError = console.error;
    const customConsoleError = function(message?: any, ...optionalParams: any[]) {
      // Create a string representation of the message for checking
      const messageStr = String(message);

      // List of errors to suppress
      const suppressErrors = [
        'WalletDisconnectedError',
        'Server responded with 429',
        'Retrying after',
        'Too Many Requests'
      ];

      // Check if the message contains any of the errors we want to suppress
      const shouldSuppress = suppressErrors.some(errorText => 
        messageStr.includes(errorText) ||
        (typeof message === 'object' && message?.name === errorText)
      );

      if (shouldSuppress) {
        return;
      }

      originalConsoleError(message, ...optionalParams);
    };
    
    console.error = customConsoleError;
    
    return () => {
      console.error = originalConsoleError;
    };
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider 
        wallets={wallets} 
        autoConnect 
        onError={(error) => {
          if (error.name === 'WalletDisconnectedError') return;
          console.error(error);
        }}
      >
        <WalletChangeProvider>
          {children}
        </WalletChangeProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

