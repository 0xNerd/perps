'use client'
import { FC, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import PreferencesTab from './PreferencesTab';

interface AuthenticatedSidebarProps {
  balance: number;
  solPrice: number;
  onClose: () => void;
  onDisconnect: () => void;
}

const AuthenticatedSidebar: FC<AuthenticatedSidebarProps> = ({
  balance,
  solPrice,
  onClose,
  onDisconnect,
}) => {
  const { publicKey } = useWallet();
  const [activeTab, setActiveTab] = useState<'account' | 'preferences'>('account');

  const handleCopyAddress = async () => {
    if (!publicKey) return;
    try {
      await navigator.clipboard.writeText(publicKey.toString());
      toast.success('Address copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy address');
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#131920]">
      {/* Header - Fixed */}
      <motion.div 
        className="flex-none relative bg-gradient-to-br from-[#1C2630] to-[#131920] p-6 border-b border-white/5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/5"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        {/* SOL Price Display */}
        <div className="mb-6">
          <div className="text-sm text-white/60">SOL Price</div>
          <div className="text-2xl font-bold text-white">
            ${solPrice.toFixed(2)}
          </div>
        </div>

        {/* Wallet Info */}
        <div className="flex items-center gap-4">
          <motion.div 
            className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500/20 to-orange-500/40 flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg className="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" strokeWidth="2"/>
            </svg>
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/60">
                {`${publicKey?.toString().slice(0, 4)}...${publicKey?.toString().slice(-4)}`}
              </span>
              <button 
                onClick={handleCopyAddress}
                className="rounded-md bg-white/5 p-1 hover:bg-white/10"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M8 4v12h12V4H8zm-2-2h16v16H6V2zm4 18h12v2H4V6h2v14z"/>
                </svg>
              </button>
            </div>
            <div className="mt-1 text-xl font-bold text-white">
              {balance.toFixed(3)} SOL
            </div>
            <div className="text-sm text-white/60">
              ≈ ${(balance * solPrice).toFixed(2)}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tab Selector - Fixed */}
      <div className="flex-none flex gap-2 p-4">
        {(['account', 'preferences'] as const).map((tab) => (
          <motion.button
            key={tab}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              activeTab === tab 
                ? 'bg-orange-500 text-white' 
                : 'bg-[#1C2630] text-white/60 hover:bg-[#232D38]'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </motion.button>
        ))}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'account' && (
            <motion.div 
              className="p-6 space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Quick Links */}
              <div className="space-y-2">
                <div className="text-sm text-white/60">Quick Links</div>
                <div className="grid grid-cols-2 gap-3">
                  <a 
                    href="/earn"
                    className="flex items-center gap-2 rounded-lg bg-[#1C2630] p-3 hover:bg-[#232D38] transition-colors group"
                  >
                    <svg className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="12" cy="12" r="6" strokeWidth="2"/>
                    </svg>
                    <span className="text-sm text-white/80 group-hover:text-orange-500 transition-colors">Earn</span>
                  </a>
                  
                  <a 
                    href="" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg bg-[#1C2630] p-3 hover:bg-[#232D38] transition-colors"
                  >
                    <svg className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    <span className="text-sm text-white/80">Docs</span>
                  </a>
                </div>
              </div>

              {/* Network Status */}
              <div className="space-y-2">
                <div className="text-sm text-white/60">Network Status</div>
                <div className="rounded-lg bg-[#1C2630] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white">Solana</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-orange-500 animate-pulse"/>
                      <span className="text-sm text-white/60">Connected</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Platform Info */}
              <div className="space-y-2">
                <div className="text-sm text-white/60">Platform</div>
                <div className="rounded-lg bg-[#1C2630] p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-white/60">Version</span>
                    <span className="text-sm text-white">1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-white/60">Chain</span>
                    <span className="text-sm text-white">Solana Mainnet</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'preferences' && <PreferencesTab />}
        </AnimatePresence>
      </div>

      {/* Footer - Fixed */}
      <div className="flex-none p-6 border-t border-white/5">
        <motion.button 
          onClick={onDisconnect}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full rounded-xl bg-[#1C2630] py-2.5 text-sm font-medium text-white hover:bg-[#232D38] transition-colors"
        >
          Disconnect
        </motion.button>
      </div>
    </div>
  );
};

export default AuthenticatedSidebar; 