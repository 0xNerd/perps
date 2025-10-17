import { PerformanceMetrics, TraderPerformance } from "@/lib/types";
import { USD_DECIMALS } from "@/utils/constants";


export class TraderAccount {
  public owner: string;
  public copyPool: string;
  public totalFollowers: number;
  public performanceMetrics: PerformanceMetrics;
  public createdOn: string;
  public aumUsd: number;
  public address: string;
  
  constructor(
    trader: TraderPerformance
  ) {
    this.owner = trader.owner;
    this.copyPool = trader.copyPool;
    this.totalFollowers = trader.currentFollowers;
    this.performanceMetrics = {
      totalProfitUsd: trader.totalProfitUsd,
      totalLossUsd: trader.totalLossUsd,
      totalTrades: trader.totalTrades,
      totalWins: trader.totalWins,
      totalLosses: trader.totalLosses
    };
    this.createdOn = trader.createdOn;
    this.address = trader.trader;
    this.aumUsd = trader.currentAumUsd;
  }

  getWinRate(): number {
    return this.performanceMetrics.totalWins / this.performanceMetrics.totalTrades;
  } 

  getProfitFactor(): number {
    return this.performanceMetrics.totalProfitUsd / this.performanceMetrics.totalLossUsd;
  }

  getAumUsd(): number {
    return this.aumUsd / Math.pow(10, USD_DECIMALS);
  }
}