'use client'
import WalletDropdownButton from './WalletButton';
import Image from 'next/image';
import Link from 'next/link';
import { NavigationMenu } from './NavigationMenu';

import { useModalStore } from '@/stores/useModalStore';
import { useWallet } from '@solana/wallet-adapter-react';
import { usePathname } from 'next/navigation';


export function HeaderHome() {
  const pathname = usePathname();
  const openLoginModal = useModalStore(state => state.openLoginModal);

  const { connected, publicKey } = useWallet();

  return (
    <>
      {/* Desktop Header */}
      <header className="z-50 hidden lg:block bg-black">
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
          {pathname !== '/' && (
            <div>
              <NavigationMenu />
            </div>
          )}

          {/* Connect Wallet Button */}
          <div className="w-42 z-50">
            {pathname === '/' ? (
              <Link 
                href="/trade" 
                className="px-6 py-2.5 bg-gradient-to-tr from-orange-500/20 to-orange-600/20
                          hover:from-orange-500/30 hover:to-orange-600/30
                          border border-orange-500/20 hover:border-orange-500/30
                          rounded-xl text-orange-400 hover:text-orange-300
                          text-sm font-medium shadow-lg shadow-orange-500/10
                          transition-all duration-200"
              >
                Launch App
              </Link>
            ) : (
              <WalletDropdownButton />
            )}
          </div>
        </div>
      </header>

      {/* Mobile Header - Only shown on homepage */}
      <header className="fixed top-0 left-0 right-0 z-50 lg:hidden">
        <div className="mx-auto px-4 h-16 flex items-center justify-between bg-gradient-to-b from-black to-black/0">
          <Link href="/" className="relative">
            <Image 
              src="/logo.png" 
              alt="logo" 
              width={250} 
              height={250}
              className="w-12 h-auto"
            />
          </Link>
          {pathname === '/' ? (
            <Link 
              href="/trade" 
              className="px-4 py-2 bg-gradient-to-tr from-orange-500/20 to-orange-600/20
                        hover:from-orange-500/30 hover:to-orange-600/30
                        border border-orange-500/20 hover:border-orange-500/30
                        rounded-xl text-orange-400 hover:text-orange-300
                        text-sm font-medium shadow-lg shadow-orange-500/10
                        transition-all duration-200"
            >
              Launch App
            </Link>
          ) : (
            <button 
              onClick={openLoginModal}
              className="px-4 py-2 bg-orange-500/10 rounded-xl border border-orange-500/20 text-orange-500 text-sm font-medium flex items-center gap-2"
            >
              {connected ? (
                <>
                  <span>{publicKey?.toBase58()?.slice(0, 4)}...{publicKey?.toBase58()?.slice(-4)}</span>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                </>
              ) : (
                'Connect'
              )}
            </button>
          )}
        </div>
      </header>

    </>
  );
} 