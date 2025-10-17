export default function TradeLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return (
        <div className="flex flex-col overscroll-none touch-none lg:touch-auto h-[100dvh]">
            {children}
        </div>
    )
  }