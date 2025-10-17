import { PublicKey } from "@solana/web3.js";
import { tokenAddressToToken, TokenE } from "./Token";
import {
  Assets,
  BorrowRateParams,
  BorrowRateState,
  OracleParams,
  PriceStat,
  Fees,
  PricingParams,
  Stats,
  IndexedCustody
} from "./types";
import { USD_DECIMALS } from "@/utils/constants";


export class CustodyAccount {
  public pool: PublicKey;
  public mint: PublicKey;
  public tokenAccount: PublicKey;
  public decimals: number;
  public isStable: boolean;
  public oracle: OracleParams;
  public pricing: PricingParams;
  public fees: Fees;
  public borrowRate: BorrowRateParams;

  // dynamic variable;
  public assets: Assets;
  public collectedFees: Stats;
  public borrowRateState: BorrowRateState;

  public address: PublicKey;

  constructor(custody: IndexedCustody) {

    this.pool = new PublicKey(custody.pool);
    this.mint = new PublicKey(custody.mint);
    this.tokenAccount = new PublicKey(custody.tokenAccount);
    this.decimals = custody.decimals;
    this.isStable = custody.isStable;
    this.oracle = custody.oracle;
    this.pricing = custody.pricingParams;
    this.fees = custody.fees;
    this.borrowRate = custody.borrowRateParams;

    this.assets = custody.assets;
    this.collectedFees = custody.collectedFees;
    this.borrowRateState = custody.borrowRateState;

    this.address = new PublicKey(custody.address);
  }

  getTokenE(): TokenE {
    return tokenAddressToToken(this.mint.toString())!;
  }

  getCustodyLiquidity(price: number): number {
      try {
          const availableTokens = this.assets.owned - this.assets.locked;
          return (price * availableTokens) / 10 ** this.decimals;
      } catch (e) {
          console.log("liquidity calculation error", e);
          throw e;
      }
  }

  getCurrentWeight(stats: PriceStat, liquidity: number): number {
    let weight =
      (100 *
        stats.currentPrice *
        (Number(this.assets.owned) / 10 ** this.decimals)) /
      liquidity;

    return weight ? weight : 0;
  }

  getAmount(): number {
    return Number(this.assets.owned) / 10 ** this.decimals;
  }

  getAddFee(): number {
    return Number(this.fees.addLiquidity) / 100;
  }

  getUtilizationRate(): number {
    if (!this.assets.owned || this.assets.owned === 0) {
        return 0;
    }
    
    try {
        // Convert to numbers after division to maintain precision
        const lockedAmount = this.assets.locked;
        const ownedAmount = this.assets.owned;
        
        // Calculate percentage (0-100)
        const utilization = (lockedAmount / ownedAmount) * 100;
        
        // Ensure we don't return more than 100%
        return Math.min(100, Math.max(0, utilization));
    } catch (e) {
        console.error("Error calculating utilization rate:", e);
        return 0;
    }
  }

  getMaxPositionLimit(price: number): number {
    // Convert USD limit to token amount
    const maxLimitUsd = this.pricing.maxTotalLockedUsd / Math.pow(10, USD_DECIMALS);
    return maxLimitUsd / price;
}

  getCurrentUsage(): number {
      return this.assets.locked / Math.pow(10, this.decimals);
  }

  // You already have getUtilizationRate(), but if you want it in this format:
  getUtilizationPercentage(): number {
      if (this.assets.owned === 0) return 0;
      return (this.getCurrentUsage() / this.getAmount()) * 100;
  }

  getMaxPositionUsd(): number {
    return this.pricing.maxTotalLockedUsd / Math.pow(10, USD_DECIMALS);
  }

  getMinPositionUsd(): number {
    return 10
  }
}
