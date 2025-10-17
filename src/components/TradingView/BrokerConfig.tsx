import { 
  Position,
  ConnectionStatus,
  TradeContext,
  ActionMetaInfo,
  Order,
  AccountManagerInfo,
  DefaultContextMenuActionsParams,
  Execution,
  IsTradableResult,
  PreOrder,
  PlaceOrderResult,
  InstrumentInfo,
  AccountId,

  IBrokerWithoutRealtime
} from '../../../public/charting_library'
import { getSymbol } from '@/lib/Token';
import { PositionAccount } from '@/lib/PositionAccount';
import { calculatePositionValue } from '@/utils/positionCalculations';
import { OracleUI, Side } from '@/lib/types';
import { closePosition } from '@/actions/closePosition';
import { WalletContextState } from '@solana/wallet-adapter-react';
import { Connection } from '@solana/web3.js';
import { PoolAccount } from '@/lib/PoolAccount';
import { getAllUserData } from "@/hooks/storeHelpers/fetchUserData";


import { CustodyAccount } from '@/lib/CustodyAccount';
import { UserAccount } from '@/lib/UserAccount';

// Broker implementation (Placeholder - fill in your logic)
export class MyBroker implements IBrokerWithoutRealtime {
  private positions_data: PositionAccount[];
  private positionLines: any[] = [];
  public oraclePrice: OracleUI;
  private custody: CustodyAccount;
  private walletContextState: WalletContextState;
  private connection: Connection;
  private pool: PoolAccount;

  private showChartPositions: boolean;
  private withFees: boolean;
  private slippageTolerance: number;
  private host?: any;

  set positionsData(positions: PositionAccount[]) {
    this.positions_data = positions;
  }

  setHost(host: any) {
    this.host = host;
  }

  set showChartPositionsValue(value: boolean) {
    this.showChartPositions = value;
    // Trigger positions refresh when the value changes
    this.positions?.();
  }

  constructor(positions: PositionAccount[], oraclePrice: OracleUI, custody: CustodyAccount, walletContextState: WalletContextState, connection: Connection, pool: PoolAccount, poolData: Record<string, PoolAccount>,  showChartPositions: boolean, withFees: boolean, slippageTolerance: number,) {
    this.positions_data = positions;
    this.oraclePrice = oraclePrice!;
    this.custody = custody!;
    this.walletContextState = walletContextState;
    this.connection = connection;
    this.pool = pool;

    this.showChartPositions = showChartPositions;
    this.withFees = withFees;
    this.slippageTolerance = slippageTolerance;
  }

  positions?(): Promise<Position[]> {
    try {

      // Clear existing position lines when toggling off
      if (!this.showChartPositions && this.positionLines.length > 0) {
        this.positionLines.forEach(line => {
          try {
            line.remove();
          } catch (error) {
            console.error('Error removing line:', error);
          }
        });
        this.positionLines = [];
        return Promise.resolve([]);
      }

      // Clear existing lines before creating new ones
      if (this.positionLines.length > 0) {
        this.positionLines.forEach(line => {
          try {
            line.remove();
          } catch (error) {
            console.error('Error removing existing line:', error);
          }
        });
        this.positionLines = [];
      }

      const mappedPositions = this.positions_data
        .filter(pos => pos && pos.token) // Filter out invalid positions
        .map(pos => {
          const size = pos.sizeUsd ? Number(pos.sizeUsd.toString()) / 10 ** 6 : 0;
          const price = pos.price ? Number(pos.price.toString()) / 10 ** 6 : 0;
          const isLong = pos.side === Side.Long;

          const priceUsd = parseFloat(this.oraclePrice.price) * Math.pow(10, this.oraclePrice.expo);
          const { profitAmount } = calculatePositionValue({
            entryPrice: price,
            currentPrice: priceUsd,
            positionSizeUsd: size,
            collateralUsd: Number(pos.collateralUsd.toString()) / 10 ** 6,
            isLong,
            custody: this.custody,
            withFees: this.withFees
          });

          if (this.host && this.showChartPositions) {
            try {
              // Modern color scheme
              const colors = Number(profitAmount) > 0 
                ? {
                    line: '#00ffa3',      // Bright neon green
                    background: '#00b377', // Darker green for depth
                    border: '#33ffc4',    // Lighter green for border
                  }
                : {
                    line: '#ff0055',      // Bright neon pink/red
                    background: '#cc0044', // Darker pink/red for depth
                    border: '#ff3377',    // Lighter pink/red for border
                  };
              
              const positionLine = this.host.createPositionLine();

              positionLine
                .setPrice(price)
                .setQuantity(`$${Math.abs(size).toFixed(2)}`)
                .setText(`${pos.token.toString()}-${isLong ? 'LONG' : 'SHORT'}`)
                .setExtendLeft(true)
                // Line styling
                .setLineColor(colors.line)
                .setLineStyle(1)  // 1 for solid line
                .setLineWidth(2)  // Slightly thicker line
                // Body styling
                .setBodyTextColor('#FFFFFF')
                .setBodyBackgroundColor(colors.background)
                .setBodyBorderColor(colors.border)
                // Quantity styling
                .setQuantityBackgroundColor(colors.background)
                .setQuantityBorderColor(colors.border)
                .setQuantityTextColor('#FFFFFF')
                // Close button styling
                .setCloseButtonBackgroundColor(colors.background)
                .setCloseButtonBorderColor(colors.border)
                .setCloseButtonIconColor('#FFFFFF')
                .setCloseTooltip('Close Position');

              // Add close handler
              positionLine.onClose(async () => {
                await closePosition(
                  this.walletContextState,
                  this.connection, 
                  pos!,
                  this.pool,
                  pos!.collateralToken,
                  pos!.token,
                  this.slippageTolerance,
                );

              });
              
              this.positionLines.push(positionLine);
            } catch (error) {
              console.error('Error creating position line:', error);
            }
          } else {
            console.log('Skipping position line creation:', {
              hasHost: !!this.host,
              showChartPositions: this.showChartPositions
            });
          }
          
          return {
            id: pos.address,
            symbol: getSymbol(pos.token!),
            qty: Math.abs(size),
            side: isLong ? 1 : -1,
            avgPrice: price,
            pl: profitAmount,
          };
        });
      
      return Promise.resolve(mappedPositions);
    } catch (error) {
      console.error('Error in positions method:', error);
      return Promise.resolve([]);
    }
  }

  accountManagerInfo(): AccountManagerInfo {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  cancelOrder(orderId: string): Promise<void> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  cancelOrders(): Promise<void> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  chartContextMenuActions(context: TradeContext, options?: DefaultContextMenuActionsParams): Promise<ActionMetaInfo[]> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  connectionStatus(): ConnectionStatus {
    console.log('connectionStatus called');
    return 1;
  }
  currentAccount(): AccountId {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  executions(symbol: string): Promise<Execution[]> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  isTradable(symbol: string): Promise<boolean | IsTradableResult> {
    return Promise.resolve(true);
  }
  modifyOrder(order: Order, confirmId?: string): Promise<void> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  orders(): Promise<Order[]> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  placeOrder(order: PreOrder, confirmId?: string): Promise<PlaceOrderResult> {
    // TODO: Implement
    throw new Error("Method not implemented.");
  }
  symbolInfo(symbol: string): Promise<InstrumentInfo> {
    return Promise.resolve({
      qty: {
        min: 0.01,
        max: 1000000,
        step: 0.01
      },
      pipValue: 1,
      pipSize: 0.01,
      minTick: 0.01,
      pricescale: 100,
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
        maxPrecision: 2
      },
      name: symbol,
      description: symbol
    });
  }
}

