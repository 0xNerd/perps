import { TokenE } from "@/lib/Token";
import { PositionAccount } from "./PositionAccount";
import { OrderAccount } from "./OrderAccount";
import { DepositAccount } from "./DepositAccount";
import { HistoryAccount } from "./HistoryAccount";

export class UserAccount {
  public positions: PositionAccount[];
  public orders: OrderAccount[];
  public deposits: DepositAccount[];
  public traderHistory: HistoryAccount[];
  public lpBalances?: Record<string, number>;
  public tokenBalances?: Record<TokenE, number>;
  
  constructor(
    positions: PositionAccount[] = [],
    orders: OrderAccount[] = [],
    deposits: DepositAccount[] = [],
    traderHistory: HistoryAccount[] = [],
    lpBalances?: Record<string, number>,
    tokenBalances?: Record<TokenE, number>,
  ) {
    this.positions = positions;
    this.orders = orders;
    this.deposits = deposits;
    this.traderHistory = traderHistory;
    this.lpBalances = lpBalances;
    this.tokenBalances = tokenBalances;
  }

  getUserLpBalance(poolAddress: string): number {
    return this.lpBalances![poolAddress] || 0;
  }
}
