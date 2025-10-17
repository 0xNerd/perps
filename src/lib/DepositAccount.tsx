import { USD_DECIMALS } from "@/utils/constants";
import { IndexedDeposit } from "./types";

export class DepositAccount {
  public pool: string 
  public owner: string
  public deposit: string
  public amountUsd: number
  public lastProfitShare: number
  public lastUpdateTs: number
  public highWaterMarkUsd: number

  constructor(
    deposit: IndexedDeposit
  ) {
    this.pool = deposit.copyPool;
    this.owner = deposit.owner;
    this.deposit = deposit.deposit;
    this.amountUsd = deposit.depositAmountUsd;
    this.lastProfitShare = deposit.lastProfitShare;
    this.lastUpdateTs = deposit.lastUpdateTs;
    this.highWaterMarkUsd = deposit.highWaterMarkUsd;
  }

  getDepositAmount(): number {
    return this.amountUsd / Math.pow(10, USD_DECIMALS);
  }

  getProfitShare(): number {
    return this.lastProfitShare / Math.pow(10, USD_DECIMALS);
  }

  getTotalValue(): number {
    const deposit = this.amountUsd;
    const profit = this.lastProfitShare;
    return (deposit + profit) / Math.pow(10, USD_DECIMALS);
  }

  getProfitPercentage(): number {
    const deposit = this.amountUsd;
    const profit = this.lastProfitShare;
    if (deposit === 0) return 0;
    return (profit / deposit) * 100;
  }

  getHighWaterMark(): number {
    return this.highWaterMarkUsd / Math.pow(10, USD_DECIMALS);
  }

  formatUSD(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  getFormattedStats(): {
    depositAmount: string;
    profitShare: string;
    totalValue: string;
    profitPercentage: string;
    highWaterMark: string;
    isProfitable: boolean;
  } {
    const profitShare = this.getProfitShare();
    const profitPercentage = this.getProfitPercentage();

    return {
      depositAmount: this.formatUSD(this.getDepositAmount()),
      profitShare: this.formatUSD(profitShare),
      totalValue: this.formatUSD(this.getTotalValue()),
      profitPercentage: `${profitPercentage.toFixed(2)}%`,
      highWaterMark: this.formatUSD(this.getHighWaterMark()),
      isProfitable: profitShare > 0
    };
  }

  calculatePerformanceFee(withdrawalAmount: number, performanceFeeBps: number): number {
    const totalValue = this.getTotalValue();
    const highWaterMark = this.getHighWaterMark();
    
    // Calculate profit above high water mark
    const profit = Math.max(0, totalValue - highWaterMark);
    if (profit === 0 || withdrawalAmount === 0) return 0;
    
    // Calculate portion of profit being withdrawn
    const withdrawalRatio = withdrawalAmount / totalValue;
    const profitPortion = profit * withdrawalRatio;
    
    // Calculate fee
    return (profitPortion * performanceFeeBps) / 10000;
  }

  // Calculate base fee for a withdrawal amount
  calculateBaseFee(withdrawalAmount: number, baseFeeBps: number): number {
    return (withdrawalAmount * baseFeeBps) / 10000;
  }

  // Get ROI since deposit
  getROI(): number {
    const deposit = this.getDepositAmount();
    const totalValue = this.getTotalValue();
    if (deposit === 0) return 0;
    return ((totalValue - deposit) / deposit) * 100;
  }

  // Check if deposit is at all-time high
  isAtAllTimeHigh(): boolean {
    return this.getTotalValue() >= this.getHighWaterMark();
  }

  // Get time since last update in hours
  getHoursSinceLastUpdate(): number {
    const now = Math.floor(Date.now() / 1000);
    const lastUpdate = this.lastUpdateTs;
    return (now - lastUpdate) / 3600;
  }

  // Enhanced stats including new metrics
  getEnhancedStats(baseFeeBps: number = 50, performanceFeeBps: number = 2000): {
    depositAmount: string;
    profitShare: string;
    totalValue: string;
    profitPercentage: string;
    highWaterMark: string;
    isProfitable: boolean;
    roi: string;
    isAtATH: boolean;
    lastUpdateHours: number;
    estimatedWithdrawalFees: {
      base: string;
      performance: string;
      total: string;
    };
  } {
    const totalValue = this.getTotalValue();
    const baseFee = this.calculateBaseFee(totalValue, baseFeeBps);
    const perfFee = this.calculatePerformanceFee(totalValue, performanceFeeBps);

    return {
      ...this.getFormattedStats(),
      roi: `${this.getROI().toFixed(2)}%`,
      isAtATH: this.isAtAllTimeHigh(),
      lastUpdateHours: Math.floor(this.getHoursSinceLastUpdate()),
      estimatedWithdrawalFees: {
        base: this.formatUSD(baseFee),
        performance: this.formatUSD(perfFee),
        total: this.formatUSD(baseFee + perfFee)
      }
    };
  }

  // Format large numbers with K/M/B suffixes
  formatLargeNumber(value: number): string {
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
    return value.toFixed(1);
  }

  // Get deposit age in days
  getDepositAge(): number {
    const now = Math.floor(Date.now() / 1000);
    const lastUpdate = this.lastUpdateTs;
    return Math.floor((now - lastUpdate) / (24 * 3600));
  }
}