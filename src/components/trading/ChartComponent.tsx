'use client';

import { FC, useMemo, useRef, useEffect, useState } from 'react';
import { TradingViewPro } from '@/components/TradingView/TradingViewPro';
import { fetchPriceFeed } from '@/utils/pyth';
import { OracleUI } from '@/lib/types';
import { TokenE, getSymbol } from '@/lib/Token';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useGlobalStore } from '@/stores/store';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { POOL_CONFIG } from '@/utils/constants';


// Types
interface ChartComponentProps {
  pair: string;
  oraclePrice: OracleUI;
  token: TokenE;
}

interface Bar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface SymbolInfo {
  name: string;
  full_name: string;
  description: string;
  type: string;
  session: string;
  timezone: string;
  exchange: string;
  minmov: number;
  pricescale: number;
  has_intraday: boolean;
  has_daily: boolean;
  has_weekly_and_monthly: boolean;
  supported_resolutions: string[];
  volume_precision: number;
  data_status: string;
}

// Constants
const RESOLUTIONS_MAP = {
  '1': '1m',
  '5': '5m',
  '15': '15m',
  '30': '30m',
  '60': '1h',
  '240': '4h',
  '1D': '1d',
  '1W': '1w',
  '1M': '1M'
} as const;

const SUPPORTED_RESOLUTIONS = Object.keys(RESOLUTIONS_MAP);

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

const ChartComponent: FC<ChartComponentProps> = (props) => {
  const {poolData} = useGlobalStore();

  const setUserData = useGlobalStore((state) => state.setUserData);
  const showChartPositions = useSettingsStore((state) => state.showChartPositions);
  const lastBarRef = useRef<Bar | null>(null);
  const subscriberRef = useRef<((bar: Bar) => void) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const retryCountRef = useRef(0);
  const { connection } = useConnection();
  const walletContextState = useWallet();
  const pool = poolData[POOL_CONFIG.poolAddress.toString()]
  const custody = useMemo(() => {
    return pool?.getCustodyAccount(props.token) || null;
  }, [pool, props.token]);

  // Reset state when pair changes
  useEffect(() => {
    lastBarRef.current = null;
    subscriberRef.current = null;
    retryCountRef.current = 0;
    setIsLoading(true);
  }, [props.pair]);

  // Improved price update handler with error boundary
  useEffect(() => {
    if (!props.oraclePrice || !subscriberRef.current) return;

    try {
      const currentTime = Math.floor(Date.now() / 1000) * 1000;
      const price = parseFloat(props.oraclePrice.price) * Math.pow(10, props.oraclePrice.expo);

      if (!lastBarRef.current || 
          currentTime - lastBarRef.current.time >= getResolutionMs('1')) {
        const newBar: Bar = {
          time: currentTime,
          open: price,
          high: price,
          low: price,
          close: price,
          volume: 0
        };
        lastBarRef.current = newBar;
        subscriberRef.current(newBar);
      } else {
        const updatedBar: Bar = {
          ...lastBarRef.current,
          high: Math.max(lastBarRef.current.high, price),
          low: Math.min(lastBarRef.current.low, price),
          close: price
        };
        lastBarRef.current = updatedBar;
        subscriberRef.current(updatedBar);
      }
    } catch (error) {
      console.error('Error updating real-time price:', error);
    }
  }, [props.oraclePrice]);

  // Improved data fetching with retries
  const fetchBarsWithRetry = async (
    interval: string,
    fromSeconds: number,
    toSeconds: number,
    retryCount = 0
  ): Promise<any> => {
    try {
      const data = await fetchPriceFeed(
        interval,
        props.pair,
        fromSeconds,
        toSeconds
      );
      retryCountRef.current = 0; // Reset on success
      return data;
    } catch (error) {
      if (retryCount < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * Math.pow(2, retryCount)));
        return fetchBarsWithRetry(interval, fromSeconds, toSeconds, retryCount + 1);
      }
      throw error;
    }
  };

  const datafeed = useMemo(() => ({
    onReady: (callback: (config: any) => void) => {
      setTimeout(() => {
        callback({
          supported_resolutions: SUPPORTED_RESOLUTIONS,
          exchanges: [{ value: props.pair, name: props.pair, desc: '' }],
          symbols_types: [{ name: 'crypto', value: 'crypto' }],
        });
      }, 0);
    },

    searchSymbols: () => {
      // Implement if needed
    },

    resolveSymbol: (
      symbolName: string,
      onSymbolResolvedCallback: (symbolInfo: SymbolInfo) => void,
      onErrorCallback?: (error: string) => void
    ) => {
      setTimeout(() => {
        try {
          onSymbolResolvedCallback({
            name: symbolName,
            full_name: symbolName,
            description: symbolName,
            type: 'crypto',
            session: '24x7',
            timezone: 'Etc/UTC',
            exchange: 'PYTH',
            minmov: 1,
            pricescale: 100000000,
            has_intraday: true,
            has_daily: true,
            has_weekly_and_monthly: true,
            supported_resolutions: SUPPORTED_RESOLUTIONS,
            volume_precision: 8,
            data_status: 'streaming',
          });
        } catch (error) {
          onErrorCallback?.(error instanceof Error ? error.message : 'Symbol resolution failed');
        }
      }, 0);
    },

    getBars: async (
      symbolInfo: SymbolInfo,
      resolution: string,
      periodParams: {
        from: number;
        to: number;
        countBack: number;
        firstDataRequest: boolean;
      },
      onHistoryCallback: (bars: Bar[], meta: { noData: boolean }) => void,
      onErrorCallback?: (error: string) => void
    ) => {
      try {
        setIsLoading(true);
        const interval = RESOLUTIONS_MAP[resolution as keyof typeof RESOLUTIONS_MAP] || '15m';
        const fromSeconds = Math.floor(periodParams.from);
        const toSeconds = Math.floor(periodParams.to);

        const data = await fetchBarsWithRetry(interval, fromSeconds, toSeconds);

        if (!data.bars?.length) {
          onHistoryCallback([], { noData: true });
          return;
        }

        const bars = data.bars.map((bar: any) => ({
          time: bar.t,
          open: parseFloat(bar.o.toString()),
          high: parseFloat(bar.h.toString()),
          low: parseFloat(bar.l.toString()),
          close: parseFloat(bar.c.toString()),
          volume: parseFloat(bar.v.toString()) || 0
        }));

        onHistoryCallback(bars, { noData: false });
      } catch (error) {
        console.error('Error fetching bars:', error);
        onErrorCallback?.(error instanceof Error ? error.message : 'Failed to fetch price data');
      } finally {
        setIsLoading(false);
      }
    },

    subscribeBars: (
      symbolInfo: SymbolInfo,
      resolution: string,
      onRealtimeCallback: (bar: Bar) => void,
      subscriberUID: string
    ) => {
      subscriberRef.current = onRealtimeCallback;
    },

    unsubscribeBars: (subscriberUID: string) => {
      subscriberRef.current = null;
      lastBarRef.current = null;
    },
  }), [props.pair]);

  // Helper function to get milliseconds for resolution
  const getResolutionMs = (resolution: string): number => {
    const map: { [key: string]: number } = {
      '1': 60000,    // 1 minute
      '5': 300000,   // 5 minutes
      '15': 900000,  // 15 minutes
      '30': 1800000, // 30 minutes
      '60': 3600000, // 1 hour
      // ... add other resolutions as needed
    };
    return map[resolution] || 900000; // default to 15 minutes
  };

  return (
    <div className="relative w-full h-full">
      <TradingViewPro 
        datafeed={datafeed} 
        symbol={getSymbol(props.token)}
        oraclePrice={props.oraclePrice!}
        custody={custody!}
        walletContextState={walletContextState}
        connection={connection}
        pool={pool}
        poolData={poolData}
        setUserData={setUserData}
        showChartPositions={showChartPositions}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-[#1C2631]/50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      )}
    </div>
  );
};

export default ChartComponent;
