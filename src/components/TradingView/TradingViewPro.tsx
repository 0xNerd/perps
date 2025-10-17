import { useEffect, useRef } from 'react'
import {
  widget,
  ResolutionString,
  TradingTerminalWidgetOptions,
} from '../../../public/charting_library'
import * as React from 'react'
import { MyBroker } from './BrokerConfig'
import { useGlobalStore } from '@/stores/store'
import { useSettingsStore } from '@/stores/useSettingsStore';
import { OracleUI } from '@/lib/types'
import { CustodyAccount } from '@/lib/CustodyAccount'
import { WalletContextState } from '@solana/wallet-adapter-react'
import { Connection } from '@solana/web3.js'
import { PoolAccount } from '@/lib/PoolAccount'
import { UserAccount } from '@/lib/UserAccount'

interface ChartingLibraryWidgetOptions extends TradingTerminalWidgetOptions {
  widgetbar_settings?: {
    details: boolean;
    watchlist: boolean;
    news: boolean;
    datawindow: boolean;
    watchlist_settings: {
      default_symbols: string[];
    };
  };
  enableTradingWithoutRealtime?: boolean;
  showTradingPanel?: boolean;
  showPositionsPanel?: boolean;
  showOrdersPanel?: boolean;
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
  format: string;
}

export interface ChartContainerProps {
  symbol: ChartingLibraryWidgetOptions['symbol']
  interval: ChartingLibraryWidgetOptions['interval']
  libraryPath: ChartingLibraryWidgetOptions['library_path']
  chartsStorageUrl: ChartingLibraryWidgetOptions['charts_storage_url']
  chartsStorageApiVersion: ChartingLibraryWidgetOptions['charts_storage_api_version']
  clientId: ChartingLibraryWidgetOptions['client_id']
  userId: ChartingLibraryWidgetOptions['user_id']
  fullscreen: ChartingLibraryWidgetOptions['fullscreen']
  autosize: ChartingLibraryWidgetOptions['autosize']
  studiesOverrides: ChartingLibraryWidgetOptions['studies_overrides']
  container: ChartingLibraryWidgetOptions['container']
  theme: ChartingLibraryWidgetOptions['theme']
  widgetbar_settings?: {
    details: boolean;
    watchlist: boolean;
    news: boolean;
    datawindow: boolean;
    watchlist_settings: {
      default_symbols: string[];
    };
  };
}

const enabledFeatures = [
  'hide_left_toolbar_by_default',
  'trading_account_manager',  // Add this
  'trading_positions_panel',  // Add this
  'right_toolbar',  // Add this
  'trading_panel',  // Add this
  'bottom_toolbar', // Add this
  'show_position_lines',
  'support_positions',
  'trading_position_lines',
  'display_market_status',
]

const disabledFeatures = [
  'symbol_search_hot_key',
  'header_symbol_search',
  'header_compare',
  'caption_button_text_if_possible',
  'use_localstorage_for_settings',
  'save_chart_properties_to_local_storage',
  'header_saveload',
  'compare_symbol',
  'timeframes_toolbar',
  'volume_force_overlay',
  'create_volume_indicator_by_default',
  'disable_symbol_status',
  'symbol_info'
]

const chartOverrides = {
  // Background colors
  'paneProperties.backgroundType': 'solid',
  'paneProperties.background': '#131B24',  // Matches the app's background
  'paneProperties.crossHairProperties.color': '#758696',
  
  // Toolbar
  'toolbarBgColor': '#0e151c',  // Darker shade for toolbar
  
  // Scale properties
  'scalesProperties.backgroundColor': '#131B24',
  'scalesProperties.lineColor': '#232D38',
  'scalesProperties.textColor': '#758696',
  'scalesProperties.showStudyLastValue': false,
  'scalesProperties.showStudyPlotLabels': false,
  'scalesProperties.showSymbolLabels': false,
  
  
  // Main series (candles)
  'mainSeriesProperties.candleStyle.upColor': '#00E4A3',      // Electric teal-green
  'mainSeriesProperties.candleStyle.downColor': '#FF2E6C',    // Neon rose
  'mainSeriesProperties.candleStyle.wickUpColor': '#73EEC4',  // Light electric teal-green
  'mainSeriesProperties.candleStyle.wickDownColor': '#FF699B', // Light neon rose
  'mainSeriesProperties.candleStyle.borderUpColor': '#00B682', // Darker teal-green
  'mainSeriesProperties.candleStyle.borderDownColor': '#CC2557', // Darker rose
  
  // Price line
  'mainSeriesProperties.showPriceLine': true,
  'mainSeriesProperties.priceLineWidth': 1,
  'mainSeriesProperties.priceLineColor': '#f04870',  // Keep the orange accent
  'mainSeriesProperties.showPrevClosePriceLine': false,
  
  // Legend
  'paneProperties.legendProperties.showLegend': true,
  'paneProperties.legendProperties.showSeriesOHLC': true,
  'paneProperties.legendProperties.showBarChange': true,
  'paneProperties.legendProperties.showSeriesTitle': true,
  'paneProperties.legendProperties.showStudyValues': true,
  
  // Volume
  'volumePaneSize': 'small',
  'volume.visible': false,
  
  // Other
  'mainSeriesProperties.minTick': '0.01',
  'statusLine.priceFormat.type': 'price',
}

export const TradingViewPro = ({
  datafeed,
  symbol,
  oraclePrice,
  custody,
  walletContextState,
  connection,
  pool,
  poolData,
  setUserData,
  showChartPositions

}: {
  datafeed: any
  symbol: string
  oraclePrice: OracleUI
  custody: CustodyAccount
  walletContextState: WalletContextState
  connection: Connection
  pool: PoolAccount
  poolData: Record<string, PoolAccount>
  setUserData: (userData: UserAccount) => void
  showChartPositions: boolean
}) => {
  const chartContainerRef = useRef<HTMLDivElement>() as React.MutableRefObject<HTMLDivElement>
  const resizeTimeoutRef = useRef<NodeJS.Timeout>()
  const widgetRef = useRef<any>(null)
  const chartReadyRef = useRef<boolean>(false);
  const positions = useGlobalStore((state) => state.userData.positions);
  const withFees = useSettingsStore((state) => state.pnlSettings.pnlWithFees);
  const brokerRef = useRef<MyBroker | null>(null);
  const poolRef = useRef(pool);
  const poolDataRef = useRef(poolData);

  useEffect(() => {
    poolRef.current = pool;
    poolDataRef.current = poolData;
  }, [pool, poolData]);

  useEffect(() => {
    if (!chartContainerRef.current) return;
    if (!poolRef.current || !poolDataRef.current) return;
    
    const modifiedDatafeed = {
      ...datafeed,
      resolveSymbol: (
        symbolName: string,
        onSymbolResolvedCallback: (symbolInfo: SymbolInfo) => void,

      ) => {
        setTimeout(() => {
          const symbolInfo = {
            name: symbolName,
            full_name: symbolName,
            description: symbolName,
            type: 'crypto',
            session: '24x7',
            timezone: 'Etc/UTC',
            exchange: '',
            minmov: 1,
            pricescale: 100,
            has_intraday: true,
            has_daily: true,
            has_weekly_and_monthly: true,
            supported_resolutions: ['1', '5', '15', '30', '60', '120', '240', '1D', '1W', '1M'],
            volume_precision: 2,
            data_status: 'streaming',
            format: 'price'
          };
          onSymbolResolvedCallback(symbolInfo);
        }, 0);
      },
    };

    const widgetOptions: ChartingLibraryWidgetOptions = {
      symbol: symbol,
      datafeed: modifiedDatafeed,
      interval: '15' as ResolutionString,
      container: chartContainerRef.current,
      library_path: '/charting_library/',
      locale: 'en',
      timezone: 'Etc/UTC',
      disabled_features: disabledFeatures,
      enabled_features: enabledFeatures,
      charts_storage_url: 'https://saveload.tradingview.com',
      charts_storage_api_version: '1.1',
      client_id: 'tradingview.com',
      user_id: 'public_user_id',
      fullscreen: false,
      autosize: true,
      theme: 'Dark',
      custom_css_url: '/chartcustomcss/custom.css',
      overrides: chartOverrides,
      loading_screen: {
        backgroundColor: chartOverrides['paneProperties.background'],
      },
      time_frames: [
        { text: "5y", resolution: "1W" as ResolutionString },
        { text: "1y", resolution: "1W" as ResolutionString },
        { text: "6m", resolution: "120" as ResolutionString },
        { text: "3m", resolution: "60" as ResolutionString },
        { text: "1m", resolution: "30" as ResolutionString },
        { text: "5d", resolution: "5" as ResolutionString },
        { text: "1d", resolution: "1" as ResolutionString }
      ],
      
      debug: false,
      auto_save_delay: 1,
      broker_factory: (host) => {
        if (!brokerRef.current) {
          brokerRef.current = new MyBroker(
            positions,
            oraclePrice,
            custody,
            walletContextState,
            connection,
            poolRef.current,
            poolDataRef.current,
            showChartPositions,
            withFees,
            useSettingsStore.getState().slippageTolerance,
          );
          brokerRef.current.setHost(host);
        } else {
          brokerRef.current.setHost(host);
        }
        return brokerRef.current;
      },
      broker_config: {
        configFlags: {
          supportPositions: true,
          supportTrades: true,
          supportOrdersHistory: true,
        }
      },
      enableTradingWithoutRealtime: true,
      showTradingPanel: false,
      showPositionsPanel: false,
      showOrdersPanel: false,
    }

    // Only create new widget if one doesn't exist
    if (!widgetRef.current) {
      widgetRef.current = new widget(widgetOptions);
      
      widgetRef.current.onChartReady(async () => {
        chartReadyRef.current = true;

        setTimeout(async () => {
          if (widgetRef.current) {
            widgetRef.current.applyOverrides(chartOverrides);
            
            const chart = widgetRef.current.activeChart();
            //print poolData
            if (!brokerRef.current) {
              brokerRef.current = new MyBroker(
                positions,
                oraclePrice,
                custody,
                walletContextState,
                connection,
                poolRef.current,
                poolDataRef.current,
                showChartPositions,
                withFees,
                useSettingsStore.getState().slippageTolerance,
              );
              brokerRef.current.setHost(chart);
            }
            
            await brokerRef.current.symbolInfo?.(symbol);
            await brokerRef.current.positions?.();
          }
        }, 0);
      });

      // Add resize observer
      const resizeObserver = new ResizeObserver(() => {
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current)
        }
        
        resizeTimeoutRef.current = setTimeout(() => {
          // Check if both widget and container exist
          if (widgetRef.current && chartReadyRef.current && chartContainerRef.current) {
            const height = chartContainerRef.current.clientHeight;
            // Only apply if we have a valid height
            if (height > 0) {
              widgetRef.current.applyOverrides({
                ...chartOverrides,
                'height': height
              })
            }
          }
        }, 16)
      })

      // Only observe if container exists
      if (chartContainerRef.current) {
        resizeObserver.observe(chartContainerRef.current)
      }

      return () => {
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current)
        }
        resizeObserver.disconnect()
        if (widgetRef.current) {
          widgetRef.current.remove();
          widgetRef.current = null;
          chartReadyRef.current = false;
        }
      }
    }
  }, [pool, poolData]);

  // Separate effect for position updates
  useEffect(() => {
    if (widgetRef.current && chartReadyRef.current && positions) {
      if (!brokerRef.current && poolRef.current && poolDataRef.current) {
        const chart = widgetRef.current.activeChart();
        brokerRef.current = new MyBroker(
          positions,
          oraclePrice,
          custody,
          walletContextState,
          connection,
          poolRef.current,
          poolDataRef.current,
          showChartPositions,
          withFees,
          useSettingsStore.getState().slippageTolerance,
        );
        brokerRef.current.setHost(chart);
      } else {
        brokerRef.current!.positionsData = positions;
        brokerRef.current!.oraclePrice = oraclePrice;
      }

      setTimeout(() => {
        if (brokerRef.current) {
          brokerRef.current.positions?.();
        }
      }, 0);
    }
  }, [positions, oraclePrice]);

  // Add this effect to handle showChartPositions changes
  useEffect(() => {
    if (brokerRef.current) {
      brokerRef.current.showChartPositionsValue = showChartPositions;
    }
  }, [showChartPositions]);

  // Clean up broker in component unmount
  useEffect(() => {
    return () => {
      if (brokerRef.current) {
        brokerRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={chartContainerRef}
      className="h-full w-full"
    />
  )
}
