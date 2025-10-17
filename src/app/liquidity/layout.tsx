import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Earn",
    description: "Earn on Perps",
  }

export default function LiquidityLayout({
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