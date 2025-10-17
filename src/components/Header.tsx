'use client'
import WalletDropdownButton from './WalletButton';
import Image from 'next/image';
import Link from 'next/link';
import { NavigationMenu } from './NavigationMenu';
import { usePathname } from 'next/navigation';
import { useModalStore } from '@/stores/useModalStore';
import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Home, TrendingUp, MoreVertical, Wallet, X, WandSparkles, Bitcoin, Waves } from 'lucide-react'

export function Header() {
  const pathname = usePathname();
  const openLoginModal = useModalStore(state => state.openLoginModal);
  const isCopyTradeModalOpen = useModalStore(state => state.isCopyTradeModalOpen);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Handle hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Prevent hydration mismatch

  return (
    <>
      {/* Desktop Header */}
      <header className="z-50 hidden lg:block">
        <div className="mx-auto px-2 h-14 lg:px-4 flex items-center justify-between">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-4">
            {/* Logo */}
            <Link href="/" className="relative group">
              <div className="absolute inset-0 transition-all 
                            group-hover:bg-blue-500/30 group-hover:blur-xl" />
              <Image 
                src="/logo.png" 
                alt="logo" 
                width={250} 
                height={250}
                className="relative w-16 h-auto transition-transform group-hover:scale-110"
              />
            </Link>
          </div>

          {/* Navigation Menu */}
          <div className="flex">
            <NavigationMenu />
          </div>

          {/* Connect Wallet Button */}
          <div className="w-42">
            <WalletDropdownButton />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className={`fixed bottom-[-1px] left-0 right-0 z-50 bg-[#1C2630]/80 backdrop-blur-lg border-t border-white/10 lg:hidden h-[58px] ${
        isCopyTradeModalOpen ? 'hidden' : ''
      }`}>
        <div className="flex items-center justify-around h-fit px-4 pt-2 pb-1">
          <Link 
            href="/" 
            className={`relative flex flex-col items-center ${pathname === '/' ? 'text-orange-500' : 'text-white/60'}`}
          >
            <div className="relative">
              <div className={`absolute inset-0 bg-orange-500/20 blur-md rounded-full transition-all scale-0 
                ${pathname === '/' ? 'scale-100' : ''}`} />
              <Home size={24} />
            </div>
            <span className="text-[10px] mt-1">Home</span>
          </Link>

          <Link 
            href="/trade" 
            className={`relative flex flex-col items-center ${pathname === '/trade' ? 'text-orange-500' : 'text-white/60'}`}
          >
            <div className="relative">
              <div className={`absolute inset-0 bg-orange-500/20 blur-md rounded-full transition-all scale-0 
                ${pathname === '/trade' ? 'scale-100' : ''}`} />
              <TrendingUp size={24} />
            </div>
            <span className="text-[10px] mt-1">Trade</span>
          </Link>

          <button 
            onClick={() => setIsMoreMenuOpen(true)}
            className={`relative flex flex-col items-center ${
              ['/copy', '/liquidity'].includes(pathname) ? 'text-orange-500' : 'text-white/60'
            }`}
          >
            <div className="relative">
              <div className={`absolute inset-0 bg-orange-500/20 blur-md rounded-full transition-all scale-0 
                ${['/copy', '/liquidity'].includes(pathname) ? 'scale-100' : ''}`} />
              <MoreVertical size={24} />
            </div>
            <span className="text-[10px] mt-1">More</span>
          </button>

          <button 
            className="relative flex flex-col items-center text-white/60"
            onClick={openLoginModal}
          >
            <div className="relative">
              <Wallet size={24} />
            </div>
            <span className="text-[10px] mt-1">Wallet</span>
          </button>
        </div>
      </nav>

      {/* More Menu Modal */}
      {isMoreMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm lg:hidden">
          <div className="absolute bottom-0 w-full rounded-t-2xl bg-[#1C2630] pb-8">
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h3 className="text-lg font-semibold text-white">More Options</h3>
              <button 
                onClick={() => setIsMoreMenuOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg"
              >
                <X size={24} stroke="white" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <Link 
                href="/copy"
                onClick={() => setIsMoreMenuOpen(false)}
                className={`flex items-center space-x-3 p-3 rounded-lg ${
                  pathname === '/copy' ? 'bg-orange-500' : 'bg-white/5'
                }`}
              >
                <WandSparkles size={24} />
                <span className="text-white">Copy Trade</span>
              </Link>
              <Link 
                href="/earn"
                onClick={() => setIsMoreMenuOpen(false)}
                className={`flex items-center space-x-3 p-3 rounded-lg ${
                  pathname === '/earn' ? 'bg-orange-500' : 'bg-white/5'
                }`}
              >
                <Bitcoin size={24} />
                <span className="text-white">Earn</span>
              </Link>
              <Link 
                href="/liquidity"
                onClick={() => setIsMoreMenuOpen(false)}
                className={`flex items-center space-x-3 p-3 rounded-lg ${
                  pathname === '/liquidity' ? 'bg-orange-500' : 'bg-white/5'
                }`}
              >
                <Waves size={24} />
                <span className="text-white">Liquidity</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 