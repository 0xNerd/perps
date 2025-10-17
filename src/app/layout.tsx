import type { Metadata, Viewport } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google'
import './globals.css';
import { Toaster } from 'react-hot-toast';
import AppWalletProvider from '@/context/AppWalletProvider';
import { Analytics } from '@vercel/analytics/react';

import { Footer2 } from '@/components/FooterApp';

export const viewport: Viewport = {
  themeColor: '#000000',
};

export const metadata: Metadata = {
  title: "Perps",
  description: "Perps is a decentralized perpetual futures exchange built on the Solana blockchain.",
  openGraph: {
    title: 'Perps',
    description: 'Perps is a decentralized perpetual futures exchange built on the Solana blockchain.',
    url: 'https://perps.trade',
    siteName: 'Perps',
    images: [
      {
        url: 'https://perps.trade/x-share.png',
        width: 1200,
        height: 630,
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Perps',
    description: 'Perps is a decentralized perpetual futures exchange built on the Solana blockchain.',
    creator: '@Perps_',
    images: ['https://perps.trade/x-share.png'],
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <AppWalletProvider>
          <main className="flex-1 min-h-screen">
            {children}
          </main>
          <Footer2 
            network={process.env.NEXT_PUBLIC_ENV === 'production' ? 'mainnet' : 'devnet'}
          />
        </AppWalletProvider>
        <Analytics />
        <Toaster 
          toastOptions={{
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </body>
      <GoogleAnalytics gaId="G-0VJZELEVCP" />
    </html>
  );
}
