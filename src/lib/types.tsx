import { TokenE } from "@/lib/Token";
import { BN } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";


export type OrderType = 'market' | 'limit';
export type PositionSide = 'long' | 'short';

export interface PerformanceMetrics {
  totalProfitUsd: BN;            // Total profit generated for followers
  totalLossUsd: BN;              // Total loss incurred
  totalTrades: BN;            // Total trades
  totalWins: BN;              // Total wins
  totalLosses: BN;            // Total losses
}

export interface PositionQuote {
  entryPrice: number;
  liquidationPrice: number;
  fees: {
    tradeFee: number;
    swapInFee: number;
    swapOutFee: number;
  };
  collateralIn: string | TokenE;
  leverage: number;
  payToken: TokenE;
  hourlyBorrowRate: number;
  limits: {
    liquidity: number;
    max: number;
    current: number;
  };
}

export interface OracleUI {
    price: string;
    conf: string;
    expo: number;
    publish_time: number;
}

export interface TokenRatios {
  target: BN;
  min: BN;
  max: BN;
}

export interface BorrowRateParams {
  baseRate: BN;
  slope1: BN;
  slope2: BN;
  optimalUtilization: BN;
}

export interface Fees {
    mode: FeesMode,
    // fees have implied BPS_DECIMALS decimals
    ratioMult: BN,
    utilizationMult: BN,
    swapIn: BN,
    swapOut: BN,
    stableSwapIn: BN,
    stableSwapOut: BN,
    addLiquidity: BN,
    removeLiquidity: BN,
    openPosition: BN,
    closePosition: BN,
    liquidation: BN,
    protocolShare: BN,
    // configs for optimal fee mode
    feeMax: BN,
    feeOptimal: BN,
}

export interface Stats {
  swapUsd: BN;
  addLiquidityUsd: BN;
  removeLiquidityUsd: BN;
  openPositionUsd: BN;
  closePositionUsd: BN;
  liquidationUsd: BN;
}

export interface PricingParams {
    useEma: boolean,
    // whether to account for unrealized pnl in assets under management calculations
    useUnrealizedPnlInAum: boolean,
    tradeSpreadLong: number,
    tradeSpreadShort: number,
    swapSpread: number,
    minInitialLeverage: number,
    maxInitialLeverage: number,
    maxLeverage: number,
    maxPayoffMult: number,
    maxUtilization: number,
    maxPositionLockedUsd: number,
    maxTotalLockedUsd: number,

    minSpreadBps: BN,     // Minimum spread (e.g., 0 for 0%)
    maxSpreadBps: BN,     // Maximum spread (e.g., 4 for 0.04%)
    targetSizeUsd: BN,    // Size at which max spread is reached (e.g., 1_000_000 for $1M)
}

export interface BorrowRateState {
  currentRate: number;
  cumulativeRate: number;
  lastUpdate: number;
}

export interface Assets {
  collateral: number;
  protocolFees: number;
  owned: number;
  locked: number;
}


export enum FeesMode {
  Fixed,
  Linear,
  Optimal
}

export interface OracleParams {
  extOracleAccount: PublicKey;
  intOracleAccount: PublicKey;
  oracleType: OracleType;
  maxPriceError: number;
  maxPriceAgeSec: number;
  maxDivergenceBps: number;
}

export enum OracleType {
  None,
  Test,
  Pyth,
}

export enum Side {
  None = "None",
  Long = "Long",
  Short = "Short",
  Swap = "Swap",
}

export interface AccountMeta {
  pubkey: PublicKey;
  isSigner: boolean;
  isWritable: boolean;
}

export enum RequestType {
  Market,
  Limit,
  Trigger
}

export enum RequestChange {
  Increase,
  Decrease,
}

export interface Trader {
  owner: PublicKey;
  copyPool: PublicKey;
  totalFollowers: BN;
  performanceMetrics: PerformanceMetrics;
  lastUpdated: BN;
  createdOn: BN;
}

export interface Order {
    owner: PublicKey,                // Owner of the position request
    // v2 pool and custody
    pool: PublicKey,
    custody: PublicKey,
    collateralCustody: PublicKey,
    positionKey: PublicKey,
    // v2 position details
    mint: PublicKey,
    openTime: BN,
    updateTime: BN,
    sizeUsdDelta: BN,  
    collateralDelta: BN,
    requestChange: RequestChange,
    requestType: RequestType,     // Type of request (open, close, modify)
    side: Side,
    triggerPrice: BN,    // Price at which the request is triggered
    triggerAboveThreshold: boolean | null, // Whether the trigger price is above the threshold
    entirePosition: boolean,         // Whether the request is for the entire position
    counter: BN,                   // The random integer seed used to derive the position request address.
    executed: boolean,
}

export interface PriceStat {
  currentPrice: number;
  usdVolume24hr: number;
  usd24hrChange: number;
}

export interface IndexedEvent {
  id: string;
  eventType: EventTypes;
  pool: string;
  owner: string;
  position: string;
  timestamp: string;
  token: string; // This is the mint
  side: 'long' | 'short';
  fee: number;
  size: number;
  sizeUsd: number;
  entryPrice?: number;
  exitPrice?: number;
  profitUsd?: number;
  lossUsd?: number;
  collateral: number;
  collateralUsd: number;
  txId: string;
  isActive: boolean;
  triggerPrice?: number;
  counter?: number;
  isStopLoss?: boolean;
}

export interface IndexedCustody {
  address: string;
  pool: string;
  mint: string;
  tokenAccount: string;
  decimals: number;
  isStable: boolean;
  oracle: OracleParams;
  pricingParams: PricingParams;
  fees: Fees;
  borrowRateParams: BorrowRateParams;
  assets: Assets;
  collectedFees: Stats;
  borrowRateState: BorrowRateState;
}

export interface IndexedPool {
  address: string;
  custodies: string[];
  name: string;
  aumUsd: number;
  inceptionTime: number;
  ratios: TokenRatios[];
  lpData: Mint;
  apy: number;
}

export interface Mint {
  /** Address of the mint */
  address: string;
  /**
   * Optional authority used to mint new tokens. The mint authority may only be provided during mint creation.
   * If no mint authority is present then the mint has a fixed supply and no further tokens may be minted.
   */
  mintAuthority: string | null;
  /** Total supply of tokens */
  supply: number;
  /** Number of base 10 digits to the right of the decimal place */
  decimals: number;
  /** Is this mint initialized */
  isInitialized: boolean;
  /** Optional authority to freeze token accounts */
  freezeAuthority: string | null;
  /** Additional data for extension */
  tlvData: Buffer;
}

export interface TraderPerformance {
  trader: string;
  owner: string;
  copyPool: string;
  totalProfitUsd: number;
  totalLossUsd: number;
  totalTrades: number;
  totalWins: number;
  totalLosses: number;
  createdOn: string;
  currentFollowers: number;
  currentAumUsd: number;
  winRate: number;
  isActive: boolean;
}

export interface IndexedDeposit {
  id: string;
  deposit: string;
  owner: string;
  trader: string;
  traderInfo?: any; // Trader details from the join
  copyPool: string;
  depositAmount: number;
  depositAmountUsd: number;
  lastProfitShare: number;
  lastUpdateTs: number;
  highWaterMarkUsd: number;
  timestamp: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum EventTypes {
  Open = 'open',
  Close = 'close',
  Limit = 'limit',
  StopLoss = 'stopLoss',
  TakeProfit = 'takeProfit',
  Liquidate = 'liquidate',
}

export type PriceStats = Record<TokenE, PriceStat>;