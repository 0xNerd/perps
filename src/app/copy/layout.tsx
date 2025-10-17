import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Copy Trading",
    description: "Copy Trading Perpetuals",
}

export default function CopyTradingLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return (
        <div>
            {children}
        </div>
    )
  }