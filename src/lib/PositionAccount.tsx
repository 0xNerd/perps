import { tokenAddressToToken, TokenE } from "@/lib/Token";
import { Side, IndexedEvent } from "@/lib/types";




export class PositionAccount {
  public owner: string;
  public pool: string;

  public openTime: string;

  public side: Side;
  public price: number;
  public sizeUsd: number;
  public collateralUsd: number;
  public collateralAmount: number;

  public token: TokenE;
  public collateralToken: TokenE;
  public address: string;
  public txId: string;


  constructor(
    position: IndexedEvent,
  
  ) {

    this.owner = position.owner;
    this.pool = position.pool;

    this.openTime = position.timestamp;

    this.side = position.side === 'long' ? Side.Long : Side.Short;
    this.price = position.entryPrice || 0;
    this.sizeUsd = position.sizeUsd;
    this.collateralUsd = position.collateralUsd;
    this.collateralAmount = position.collateral;

    this.token = tokenAddressToToken(position.token)!;
    this.collateralToken = position.side === 'long' ? tokenAddressToToken(position.token)! : TokenE.USDC;
    this.address = position.position;

    this.txId = position.txId;
  }

  // TODO update leverage with pnl?
  getLeverage(): number {

    return this.sizeUsd / this.collateralUsd;
  }

  // TODO fix getTimestamp to proper date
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

  getCollateralUsd(): number {
    return Number(this.collateralUsd) / 10 ** 6;
  }

  getPrice(): number {
    return Number(this.price) / 10 ** 6;
  }

  getSizeUsd(): number {
    return Number(this.sizeUsd) / 10 ** 6;
  }

  getNetValue(pnl: number): number {
    // return this.getSizeUsd() - this.getCollateralUsd();
    return Number(this.getCollateralUsd()) + pnl;
  }

}
