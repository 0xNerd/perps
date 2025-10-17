import { CustodyAccount } from '../lib/CustodyAccount';
import { USD_DECIMALS, BPS_POWER, RATE_POWER } from './constants';

import { BN } from '@coral-xyz/anchor';
import { toNative, toUiDecimals } from './formatters';

interface CalculatePositionValueParams {
  entryPrice: number;
  currentPrice: number;
  positionSizeUsd: number;
  collateralUsd: number;
  isLong: boolean;
  custody: CustodyAccount;
  withFees: boolean;
}

export const calculateTradeFee = (positionSizeUsd: number, custody: CustodyAccount): number => {
  const baseFee = custody.fees.openPosition;
  if (baseFee === 0 || positionSizeUsd === 0) return 0;

  const nativeAmount = toNative(positionSizeUsd, USD_DECIMALS);
  return Number(toUiDecimals(
    new BN(Math.ceil((nativeAmount * baseFee) / BPS_POWER)),
    USD_DECIMALS
  ));
};

export const calculateBorrowFee = (positionSizeUsd: number, custody: CustodyAccount): number => {
  const borrowRate = calculateBorrowRate(custody);
  return (positionSizeUsd * borrowRate) / RATE_POWER;
};

const calculateBorrowRate = (custody: CustodyAccount): number => {
  if (custody.assets.owned === 0) return 0;
  
  const currentUtilization = (custody.assets.locked * RATE_POWER) / custody.assets.owned;
  const optimalUtilization = custody.borrowRate.optimalUtilization;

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

export const calculatePositionValue = ({
  entryPrice,
  currentPrice,
  positionSizeUsd,
  collateralUsd,
  isLong,
  custody,
  withFees
}: CalculatePositionValueParams) => {
  if (!entryPrice || !currentPrice || !positionSizeUsd) {
    return {
      profitAmount: 0,
      profitPercentage: 0,
      currentValue: collateralUsd,
      totalFees: 0
    };
  }

  const exitFeeUsd = withFees ? calculateTradeFee(positionSizeUsd, custody) : 0;
  const interestUsd = withFees ? calculateBorrowFee(positionSizeUsd, custody) : 0;
  const totalFees = exitFeeUsd + interestUsd;

  const priceDiff = isLong 
    ? currentPrice - entryPrice
    : entryPrice - currentPrice;

  const profitAmount = (priceDiff / entryPrice) * positionSizeUsd;
  const netProfitAmount = profitAmount - totalFees;

  const currentValue = collateralUsd + netProfitAmount;
  const profitPercentage = (netProfitAmount / collateralUsd) * 100;

  return {
    profitAmount: netProfitAmount,
    profitPercentage,
    currentValue,
    totalFees
  };
}; 