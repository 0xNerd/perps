'use client'
import { FC, useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { toast } from 'react-hot-toast';
import { getSolanaBalance } from '@/utils/utils';
import { fetchSolPrice } from '@/utils/pyth';


import AuthenticatedSidebar from './AuthenticatedSidebar';

interface ConnectWalletSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: () => void;
}

const FeatureBanner = () => (
  <div className="mt-2 relative overflow-hidden rounded-xl bg-gradient-to-br from-[#1C2630] to-[#131920] p-6">
    {/* Animated background elements */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute h-32 w-32 -left-16 -top-16 bg-orange-500/20 rounded-full blur-2xl animate-pulse" />
      <div className="absolute h-32 w-32 -right-16 -bottom-16 bg-orange-500/20 rounded-full blur-2xl animate-pulse delay-700" />
      <div className="absolute h-64 w-64 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-orange-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
    </div>

    {/* Content */}
    <div className="relative flex flex-col items-center text-center space-y-4">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-500/20 to-orange-500/20 p-3">
        <svg className="w-8 h-8 text-orange-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      
      <div>
        <h3 className="text-xl font-bold text-white mb-2">
          Trade with Confidence
        </h3>
        <p className="text-sm text-white/60 max-w-sm">
          Experience lightning-fast trades with up to 100x leverage on the most advanced Solana perpetuals platform
        </p>
      </div>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-2 mt-4">
        <span className="px-3 py-1 rounded-full bg-white/5 text-xs font-medium text-white/80">
          Low Fees
        </span>
        <span className="px-3 py-1 rounded-full bg-white/5 text-xs font-medium text-white/80">
          100x Leverage
        </span>
        <span className="px-3 py-1 rounded-full bg-white/5 text-xs font-medium text-white/80">
          Instant Settlement
        </span>
      </div>
    </div>
  </div>
);

const ConnectWalletSidebar: FC<ConnectWalletSidebarProps> = ({ 
  isOpen, 
  onClose,
  onAuthSuccess 
}) => {
  // V2 
  const { wallets, select, publicKey, disconnect } = useWallet();
  const { connection } = useConnection();
  const [previouslyUsed, setPreviouslyUsed] = useLocalStorage<string[]>('previouslyUsedWallets', []);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [balance, setBalance] = useState<number>(0);
  const [solPrice, setSolPrice] = useState<number>(0);

  
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setIsClosing(false);
      // Small delay to ensure the initial transform is applied
      requestAnimationFrame(() => {
        setIsMounted(true);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchBalanceAndPrice = async () => {
      if (!publicKey) {
        setBalance(0);
        return;
      }

      try {
        // Fetch both balance and price concurrently
        const [solBalance, price] = await Promise.all([
          getSolanaBalance(connection, publicKey),
          fetchSolPrice()
        ]);

        setBalance(solBalance);
        setSolPrice(price);
      } catch (error) {
        console.error('Error fetching balance or price:', error);
        setBalance(0);
        setSolPrice(0);
      }
    };

    fetchBalanceAndPrice();
    
    // Set up interval to refresh data
    const interval = setInterval(fetchBalanceAndPrice, 10000);
    
    return () => clearInterval(interval);
  }, [publicKey, connection]);

  

  const handleClose = () => {
    setIsClosing(true);
    setIsMounted(false);
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  };

  const handleDisconnect = () => {
    disconnect();
    handleClose();
  };

  if (!isVisible && !isOpen) return null;

  // Filter previously used wallets
  const previouslyUsedWallets = wallets.filter(wallet => 
    previouslyUsed.includes(wallet.adapter.name)
  );

  const handleWalletSelect = async (wallet: any) => {
    try {
      setError(null);
      select(wallet.adapter.name);
      await wallet.adapter.connect();
      
      if (!previouslyUsed.includes(wallet.adapter.name)) {
        setPreviouslyUsed([wallet.adapter.name, ...previouslyUsed].slice(0, 3));
      }

      onAuthSuccess?.();
      handleClose();
      toast.success('Successfully connected wallet');
    } catch (error) {
      console.error('Failed to select wallet:', error);
      toast.error('Failed to connect wallet');
      setError('Failed to connect wallet. Please try again.');
    }
  };

  const WalletButton = ({ wallet, isPreviouslyUsed }: { wallet: any, isPreviouslyUsed: boolean }) => (
    <button 
      onClick={() => handleWalletSelect(wallet)}
      className={`group relative flex h-14 w-full items-center gap-3 overflow-hidden rounded-xl 
        ${isPreviouslyUsed 
          ? 'bg-gradient-to-r from-orange-500/10 to-orange-500/10 hover:from-orange-500/20 hover:to-orange-500/20' 
          : 'bg-[#1C2630] hover:bg-[#232D38]'} 
        p-4 transition-all duration-200 hover:scale-[1.02]`}
    >
      <div className="relative">
        <div className="absolute inset-0 animate-pulse rounded-full bg-white/5" />
        <img 
          className="relative h-8 w-8 rounded-full object-contain" 
          src={wallet.adapter.icon} 
          alt={wallet.adapter.name}
        />
      </div>
      
      <div className="flex flex-col items-start">
        <span className="text-sm font-medium text-white">{wallet.adapter.name}</span>
        {isPreviouslyUsed && (
          <span className="text-xs text-orange-400">Recently used</span>
        )}
      </div>

      <div className="ml-auto flex items-center space-x-2 opacity-0 transition-opacity group-hover:opacity-100">
        <span className="text-xs text-white/50">Connect</span>
        <svg className="h-4 w-4 text-orange-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M13 7L18 12M18 12L13 17M18 12H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </button>
  );

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 z-[998] transition-opacity duration-300
          ${isClosing || !isMounted ? 'opacity-0' : 'opacity-100'}`}
        onClick={handleClose}
      />
      
      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 right-0 w-full max-w-[500px] z-[999] bg-[#131920] shadow-xl
          transition-transform duration-300 ease-in-out transform
          ${isClosing || !isMounted ? 'translate-x-full' : 'translate-x-0'}`}
      >
        {publicKey ? (
          <AuthenticatedSidebar
            balance={balance}
            solPrice={solPrice}
            onClose={handleClose}
            onDisconnect={handleDisconnect}
          />
        ) : (
          <div className="h-full flex flex-col">
            {/* Fixed Header */}
            <div className="flex-none p-4 bg-[#131920] border-b border-white/5">
              <div className="relative flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Connect Wallet
                  </h2>
                  <p className="mt-2 text-sm text-white/60">
                    Connect your wallet to start trading perpetuals
                  </p>
                </div>
                
                <button 
                  onClick={handleClose}
                  className="absolute top-0 right-0 rounded-full p-2 text-white/60 transition-colors hover:bg-white/5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                {/* Feature Banner */}
                <FeatureBanner />

                {error && (
                  <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                {/* Wallet List */}
                <div className="mt-6">
                  <h3 className="mb-3 text-sm font-medium text-white/60">
                    Recently Connected
                  </h3>
                  <div className="space-y-2">
                    {previouslyUsedWallets.map((wallet, index) => (
                      <WalletButton 
                        key={`previous-${index}`} 
                        wallet={wallet} 
                        isPreviouslyUsed={true}
                      />
                    ))}
                  </div>

                  {previouslyUsedWallets.length > 0 && (
                    <h3 className="mb-3 mt-6 text-sm font-medium text-white/60">
                      Other Wallets
                    </h3>
                  )}
                  
                  <div className="space-y-2">
                    {wallets
                      .filter(wallet => !previouslyUsed.includes(wallet.adapter.name))
                      .map((wallet, index) => (
                        <WalletButton 
                          key={`other-${index}`} 
                          wallet={wallet}
                          isPreviouslyUsed={false}
                        />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Fixed Footer */}
            <div className="flex-none p-4 bg-[#131920] border-t border-white/5">
              <div className="text-center text-sm text-white/40">
                First time using Solana? <a href="https://solana.com/wallets" target="_blank" className="text-orange-400 hover:text-orange-300">Learn more about wallets</a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ConnectWalletSidebar;
