import { CustodyAccount } from '../lib/CustodyAccount';
import { USD_DECIMALS, BPS_POWER, RATE_POWER } from '../utils/constants';
import { toNative, toUiDecimals } from '../utils/formatters';
import { BN } from '@coral-xyz/anchor';

// Match protocol constants

export const usePositionCalculations = () => {

  const calculateTradeFee = (
    positionSizeUsd: number,
    custody: CustodyAccount,
  ): number => {
    const baseFee = custody.fees.openPosition;
    if (baseFee === 0 || positionSizeUsd === 0) return 0;

    const nativeAmount = toNative(positionSizeUsd, USD_DECIMALS);
    const feeUsd = Number(toUiDecimals(
      new BN(Math.ceil((nativeAmount * baseFee) / BPS_POWER)),
      USD_DECIMALS
    ));
    return feeUsd;
  };

  const calculateBorrowRate = (custody: CustodyAccount): number => {
    if (custody.assets.owned === 0) {
      return 0;
    }

    // Calculate current utilization
    const currentUtilization = (custody.assets.locked * RATE_POWER) / custody.assets.owned;
    const optimalUtilization = custody.borrowRate.optimalUtilization;

    // Compute borrow rate based on utilization
    let hourlyRate;
    if (currentUtilization < optimalUtilization || optimalUtilization >= RATE_POWER) {
      hourlyRate = (currentUtilization * custody.borrowRate.slope1) / optimalUtilization;
    } else {
      hourlyRate = custody.borrowRate.slope1 + 
        ((currentUtilization - optimalUtilization) * custody.borrowRate.slope2) / 
        (RATE_POWER - optimalUtilization);
    }

    return hourlyRate + custody.borrowRate.baseRate;
  };

  const calculateBorrowFee = (positionSizeUsd: number, custody: CustodyAccount): number => {
    const borrowRate = calculateBorrowRate(custody);
    // Convert hourly rate to total fee
    return (positionSizeUsd * borrowRate) / RATE_POWER;
  };

  const calculateLiquidationPrice = (
    entryPrice: number,
    positionSizeTokens: number,
    collateralTokens: number,
    side: 'long' | 'short',
    custody: CustodyAccount,
    unrealizedPnl = { profit: 0, loss: 0 }
  ): number => {

    if (positionSizeTokens === 0 || entryPrice === 0) return 0;
    
    const positionSizeUsd = positionSizeTokens * entryPrice;
    
    // Calculate fees in USD
    const closeFeeUsd = calculateTradeFee(positionSizeUsd, custody);
    const borrowFeeUsd = calculateBorrowFee(positionSizeUsd, custody);
    
    // Combine all losses
    const unrealizedLossUsd = closeFeeUsd + borrowFeeUsd + unrealizedPnl.loss;
    
    // Calculate max loss based on leverage (matching contract scaling)
    const maxLossUsd = Math.floor((positionSizeUsd * BPS_POWER) / custody.pricing.maxLeverage);
    const totalMaxLossUsd = maxLossUsd + unrealizedLossUsd;
    
    // Calculate margin including unrealized profit
    const marginUsd = collateralTokens * entryPrice + unrealizedPnl.profit;
    
    // Calculate price difference
    const priceDiff = totalMaxLossUsd >= marginUsd 
      ? totalMaxLossUsd - marginUsd 
      : marginUsd - totalMaxLossUsd;
    
    // Scale values to maintain precision (matching program's integer math)
    const scaledPriceDiff = Math.floor(
      (priceDiff * Math.pow(10, USD_DECIMALS))
    );
    const scaledPositionPrice = Math.floor(
      (entryPrice * Math.pow(10, USD_DECIMALS))
    );
    const scaledPositionSizeUsd = Math.floor(
      positionSizeUsd * Math.pow(10, USD_DECIMALS)
    );
    
    // Calculate price move using integer math
    const priceMove = (scaledPriceDiff * scaledPositionPrice) / scaledPositionSizeUsd;
    
    // Scale back to normal decimals
    const finalPriceMove = priceMove / Math.pow(10, USD_DECIMALS);

    let liquidationPrice;
    if (side === 'long') {
      liquidationPrice = entryPrice - finalPriceMove;
    } else {
      if (totalMaxLossUsd >= marginUsd) {
        liquidationPrice = entryPrice - finalPriceMove;
      } else {
        liquidationPrice = entryPrice + finalPriceMove;
      }
    }

    return Math.max(0, liquidationPrice);
  };

  const calculateSwapFee = (
    amountIn: number,
    amountOut: number,
    custodyIn: CustodyAccount,
    custodyOut: CustodyAccount,
  ): { swapInFee: number; swapOutFee: number } => {
    const isStableSwap = custodyIn.isStable && custodyOut.isStable;
    
    // Convert to native amounts
    const nativeAmountIn = toNative(amountIn, custodyIn.decimals);
    const nativeAmountOut = toNative(amountOut, custodyOut.decimals);
    
    const swapInFeeRate = isStableSwap 
      ? custodyIn.fees.stableSwapIn
      : custodyIn.fees.swapIn;
    
    const swapInFee = swapInFeeRate === 0 || amountIn === 0
      ? 0
      : Number(toUiDecimals(
          new BN(Math.ceil((nativeAmountIn * swapInFeeRate) / BPS_POWER)), 
          custodyIn.decimals
        ));

    const swapOutFeeRate = isStableSwap
      ? custodyOut.fees.stableSwapOut
      : custodyOut.fees.swapOut;
    
    const swapOutFee = swapOutFeeRate === 0 || amountOut === 0
      ? 0
      : Number(toUiDecimals(
          new BN(Math.ceil((nativeAmountOut * swapOutFeeRate) / BPS_POWER)),
          custodyOut.decimals
        ));

    return {
      swapInFee,
      swapOutFee
    };
  };

  return {
    calculateLiquidationPrice,
    calculateTradeFee,
    calculateBorrowFee,
    calculateSwapFee,
  };
}; 