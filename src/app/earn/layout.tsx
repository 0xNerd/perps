import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Trader",
  description: "Create Trade Perpetuals",
}

export default function CreateLayout({
    children,
  }: {
    children: React.ReactNode
  }) {
    return (
        <div className="min-h-screen flex flex-col">
            {children}
        </div>
    )
  }