'use client'

import Image from 'next/image'
import Link from 'next/link'

export const FooterHome = () => {
  return (
    <footer className="relative py-20 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4">
        {/* Main Footer Content */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="flex items-center gap-3 mb-6">
          <Image 
              src="/logo.png" 
              alt="Perps" 
              width={40} 
              height={40}
              style={{ width: '40px', height: '40px' }}  // Add this line
              className="object-contain"  // Optional: helps maintain aspect ratio
            />
            <span className="hidden text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
              PERPS
            </span>
          </div>
          <p className="text-white/60 max-w-md mb-8">
            Pure Bitcoin Perpetuals on Solana. Trade with confidence using our advanced perpetuals platform.
          </p>
          
          {/* Social Links */}
          <div className="flex gap-6 mb-12">
            <Link 
              href="" 
              className="bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="w-5 h-5 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </Link>
            <Link 
              href="" 
              className="bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </Link>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <Link href="/trade" className="text-white/60 hover:text-orange-500 transition-colors">
              Trade
            </Link>
            <Link href="/copy" className="text-white/60 hover:text-orange-500 transition-colors">
              Copy
            </Link>
            <Link href="/earn" className="text-white/60 hover:text-orange-500 transition-colors">
              Earn
            </Link>
            <Link href="/liquidity" className="text-white/60 hover:text-orange-500 transition-colors">
              Liquidity
            </Link>
            <Link href="" className="text-white/60 hover:text-orange-500 transition-colors">
              Docs
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-white/40 text-sm">
          © {new Date().getFullYear()} Perpetuals. All rights reserved.
        </div>
      </div>
    </footer>
  )
}