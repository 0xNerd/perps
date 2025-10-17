import { tokenAddressToToken, TokenE } from "@/lib/Token";
import { EventTypes, IndexedEvent, Side } from "@/lib/types";

export class HistoryAccount {
  public owner: string;
  public pool: string;
  public token: TokenE;
  public price: number;
  public sizeUsd: number;
  public collateralUsd: number;
  public fee: number;
  public side: Side;
  public timestamp: string;
  public txId: string;
  public profitUsd: number;
  public lossUsd: number;
  public leverage: number;
  public eventType: EventTypes;

  constructor(
    history: IndexedEvent,
  ) {
    this.owner = history.owner;
    this.pool = history.pool;
    this.token = tokenAddressToToken(history.token)!;
    this.price = history.entryPrice || history.exitPrice || history.triggerPrice || 0;
    this.sizeUsd = history.sizeUsd;
    this.collateralUsd = history.collateralUsd;
    this.fee = history.fee;
    this.side = history.side === 'long' ? Side.Long : Side.Short;
    this.timestamp = history.timestamp;
    this.txId = history.txId;
    this.profitUsd = history.profitUsd || 0;
    this.lossUsd = history.lossUsd || 0;
    this.leverage = history.sizeUsd / history.collateralUsd;
    this.eventType = history.eventType;
  }

  getTokenE(): TokenE {
    return tokenAddressToToken(this.token)!;
  }

  calculateLeverage(): number {
    return this.sizeUsd / this.collateralUsd;
  }

  getCollateralUsd(): number {
    return Number(this.collateralUsd) / 10 ** 6;
  }

  getPnlUsd(): number {
    if (this.profitUsd > 0) {
      return this.profitUsd / 10 ** 6;
    } else {
      return -(this.lossUsd / 10 ** 6);
    }
  }

  getSizeUsd(): number {
    return Number(this.sizeUsd) / 10 ** 6;
  }

  getPrice(): number {
    return this.profitUsd / 10 ** 6;
  }

  getFee(): number {
    return Number(this.fee) / 10 ** 8; 
  }
}
