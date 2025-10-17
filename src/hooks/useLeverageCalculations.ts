import { CustodyAccount } from "@/lib/CustodyAccount";
import { BPS_POWER } from "@/utils/constants";

export const useLeverageCalculations = () => {
  const getLeverage = (
    profitAmount: number,
    sizeUsd: number,
    collateralUsd: number,
  ): number => {
    const currentMarginUsd = profitAmount > 0 
      ? collateralUsd + profitAmount
      : profitAmount < 0 && Math.abs(profitAmount) <= collateralUsd 
        ? collateralUsd - Math.abs(profitAmount)
        : 0;

    if (currentMarginUsd > 0) {
      return (sizeUsd * BPS_POWER) / currentMarginUsd;
    }

    return Number.MAX_SAFE_INTEGER;
  };

  const checkLeverage = (
    leverage: number,
    custody: CustodyAccount,
    initial: boolean
  ): boolean => {
    const maxLeverage = custody.pricing.maxLeverage;
    const minInitialLeverage = custody.pricing.minInitialLeverage;
    const maxInitialLeverage = custody.pricing.maxInitialLeverage;

    return leverage <= maxLeverage && 
      (!initial || (
        leverage >= minInitialLeverage && 
        leverage <= maxInitialLeverage
      ));
  };

  return {
    getLeverage,
    checkLeverage
  };
}; 