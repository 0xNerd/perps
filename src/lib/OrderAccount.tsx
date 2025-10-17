import { IndexedEvent, Side, EventTypes } from "@/lib/types";
import { tokenAddressToToken, TokenE } from "@/lib/Token";
import { PositionAccount } from "./PositionAccount";
import { USD_DECIMALS } from "@/utils/constants";



export class OrderAccount {
  public owner: string;
  public pool: string;

  public mint: string;
  public openTime: string;

  public sizeUsdDelta: number;
  public collateralDelta: number;
  public collateralUsdDelta: number;

  public eventType: EventTypes;
  
  public side: Side;
  public triggerPrice: number;

  public counter?: number;
  public executed: boolean;

  public token: TokenE;
  public collateralToken: TokenE;

  public positionKey?: string;
  public position?: PositionAccount;

  constructor(
    order: IndexedEvent,
    positions?: PositionAccount[]
  ) {

    this.owner = order.owner;
    this.pool = order.pool;


    this.mint = order.token;

    this.openTime = order.timestamp;

    this.side = order.side === 'long' ? Side.Long : Side.Short;
    this.triggerPrice = order.triggerPrice || 0;

    this.sizeUsdDelta = order.sizeUsd;
    this.collateralDelta = order.collateral;
    this.collateralUsdDelta = order.collateralUsd;

    this.eventType = order.eventType;

    this.counter = order.counter;

    this.executed = order.isActive;
    this.token = tokenAddressToToken(order.token)!;
    this.collateralToken = this.getCollateralToken();

    if (order.position) {
      if (typeof order.position === 'string') {
        this.positionKey = order.position;
      } else if (order.position) {
        this.positionKey = order.position;
        if (positions) {
          this.position = positions.find(position => position.address === order.position);
        }
      }
    }

  }

  getTimestamp(): string {
    const date = new Date(this.openTime);
    
    // Get time components
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    
    // Get date components
    const month = date.toLocaleString('default', { month: 'short' });
    const day = date.getDate();
    
    // Format: "Apr 8, 9:34 PM"
    return `${month} ${day}, ${formattedHours}:${formattedMinutes} ${ampm}`;
  }

  getCollateralUsdDelta(): number {
    // if eventType is TakeProfit or StopLoss, return from position
    if (this.eventType === EventTypes.TakeProfit || this.eventType === EventTypes.StopLoss) {
      return Number(this.position?.getCollateralUsd() || 0);
    }
    return Number(this.collateralUsdDelta) / 10 ** USD_DECIMALS;
  }

  getSizeUsdDelta(): number {
    // if eventType is TakeProfit or StopLoss, return from position
    if (this.eventType === EventTypes.TakeProfit || this.eventType === EventTypes.StopLoss) {
      return Number(this.position?.getSizeUsd() || 0);
    }
    return Number(this.sizeUsdDelta) / 10 ** USD_DECIMALS;
  }

  getTriggerPrice(): number {
    return this.triggerPrice / 10 ** USD_DECIMALS;
  }

  getLeverage(): number {
    const leverage = this.getSizeUsdDelta() / this.getCollateralUsdDelta();
    return Number(leverage.toFixed(1));
  }

  getNetValue(pnl: number): number {
    return Number(this.getCollateralUsdDelta()) + pnl;
  }

  getCollateralToken(): TokenE {
    if (this.side === Side.Long) {
      return this.token;
    } else {
      return TokenE.USDC;
    }
  }

  hasLinkedPosition(): boolean {
    return !!this.position;
  }

  getTakeProfit(): number | null {
    // For a take profit order, return its own trigger price
    if (this.eventType === EventTypes.TakeProfit) {
      return this.getTriggerPrice();
    }
    
    // For other order types, we can't determine the take profit
    // This would require access to all orders for the position
    return null;
  }

  getStopLoss(): number | null {
    // For a stop loss order, return its own trigger price
    if (this.eventType === EventTypes.StopLoss) {
      return this.getTriggerPrice();
    }
    
    // For other order types, we can't determine the stop loss
    // This would require access to all orders for the position
    return null;
  }
}
