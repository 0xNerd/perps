import { PositionQuote } from "@/lib/types";
import { CustodyAccount } from "@/lib/CustodyAccount";
import { PoolAccount } from "@/lib/PoolAccount";
import { PriceStats } from "@/lib/types";
import { UserAccount } from "@/lib/UserAccount";
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { MarketData } from "@/hooks/storeHelpers/fetchMarkets";
import { TraderAccount } from "@/lib/TraderAccount";
import { POOL_CONFIG } from "@/utils/constants";

interface StoreState {
  poolData: Record<string, PoolAccount>;
  setPoolData: (pool: Record<string, PoolAccount>) => void;

  custodyData: Record<string, CustodyAccount>;
  setCustodyData: (custody: Record<string, CustodyAccount>) => void;

  userData: UserAccount;
  setUserData: (user: UserAccount) => void;

  priceStats: PriceStats;
  setPriceStats: (stats: PriceStats) => void;

  priceParams: PositionQuote;
  setPriceParams: (params: PositionQuote) => void;

  marketData: Record<string, MarketData>;
  setMarketData: (market: Record<string, MarketData>) => void;

  activePair: string;
  setActivePair: (pair: string) => void;

  traderData: Record<string, TraderAccount>;
  setTraderData: (trader: Record<string, TraderAccount>) => void;

  clearUserData: () => void;
}

export const useGlobalStore = create<StoreState>()(
  devtools((set, get) => ({
    devtools: false,

    poolData: {},
    setPoolData: (poolObjs: Record<string, PoolAccount>) =>
      set({ poolData: poolObjs }),

    custodyData: {},
    setCustodyData: (custody: Record<string, CustodyAccount>) =>
      set({ custodyData: custody }),

    userData: new UserAccount(),
    setUserData: (user: UserAccount) => set({ userData: user }),

    priceStats: {},
    setPriceStats: (stats: PriceStats) => set({ priceStats: stats }),

    priceParams: {
      entryPrice: 0,
      liquidationPrice: 0,
      fees: 0,
      borrowRate: 0
    },
    setPriceParams: (params: PositionQuote) => set({ priceParams: params }),

    marketData: {},
    setMarketData: (market: Record<string, MarketData>) => set({ marketData: market }),

    activePair: POOL_CONFIG.tokens.find(t => !t.isStable)?.symbol || 'BTC',
    setActivePair: (pair) => set({ activePair: pair }),

    traderData: {},
    setTraderData: (trader: Record<string, TraderAccount>) => set({ traderData: trader }),

    clearUserData: () => set({ userData: new UserAccount() }),
  })) 
);
